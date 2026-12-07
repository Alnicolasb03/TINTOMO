import { useRouter } from 'expo-router';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { CoverCredit } from '@/components/cover-credit';
import { LoadError } from '@/components/load-error';
import { NDivider, NSection, NTabs } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { NContinueRow, NWorkTile } from '@/components/nocturne/n-works';
import { createSupabaseCatalog } from '@/data/repositories/supabase';
import { supabase } from '@/data/supabase/client';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import type { Work } from '@/domain/catalog';
import { DEFAULT_SECTIONS, sectionOfIn, type CatalogSection } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyReadings } from '@/state/my-readings';
import { useLayout } from '@/theme/layout';
import { gutterFor } from '@/theme/nocturne';
import { space } from '@/theme/tokens';

interface Loaded {
  works: Work[];
  sections: CatalogSection[];
}

/**
 * Inicio sobre datos reales: lo que estás leyendo en tu cuenta y una estantería del
 * catálogo publicado, por sección.
 *
 * No hay bloque de novedades: no hay ninguna fuente de novedades conectada, y una
 * estantería de ejemplo llamada «Novedades» sería mentira. Tampoco hay selección
 * editorial ni recomendador: cuando los haya, se dirá de dónde salen.
 */
export default function HomeScreen() {
  const router = useRouter();
  const { status } = useAuth();
  const readings = useMyReadings();
  const { width, shelfCover } = useLayout();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [section, setSection] = useState<string | null>(null);

  const load = useCallback(async (): Promise<Loaded | DataErrorKind> => {
    try {
      const catalog = createSupabaseCatalog(supabase());
      const [works, sections] = await Promise.all([catalog.listWorks(), catalog.listSections()]);
      return { works, sections: sections.length > 0 ? sections : [...DEFAULT_SECTIONS] };
    } catch (caught) {
      return classifyError(caught).kind;
    }
  }, []);

  useEffect(() => {
    let alive = true;
    void load().then((result) => {
      if (!alive) return;
      if (typeof result === 'string') setError(result);
      else {
        setLoaded(result);
        setSection((previous) => previous ?? result.sections[0]?.id ?? null);
      }
    });
    return () => {
      alive = false;
    };
  }, [load]);

  const retry = () => {
    setError(null);
    setLoaded(null);
    void load().then((result) => {
      if (typeof result === 'string') return setError(result);
      setLoaded(result);
      setSection((previous) => previous ?? result.sections[0]?.id ?? null);
    });
  };

  const reading = readings.logs.filter((log) => log.status === 'reading');
  const gutter = gutterFor(width);
  const options = (loaded?.sections ?? []).map((item) => ({ value: item.id, label: item.label }));
  const shelf = (loaded?.works ?? []).filter(
    (work) => section !== null && sectionOfIn(work, loaded?.sections ?? [])?.id === section,
  );

  return (
    <NScreen demo={false}>
      {status === 'signedIn' && reading.length > 0 ? (
        <NSection title={strings.home.continueReading}>
          <View>
            {reading.map((log, index) => {
              const work = readings.works.get(log.workId);
              return work ? (
                <Fragment key={log.id}>
                  {index > 0 ? <NDivider /> : null}
                  <NContinueRow log={log} work={work} />
                </Fragment>
              ) : null;
            })}
          </View>
        </NSection>
      ) : null}

      {status !== 'signedIn' ? (
        <View style={styles.invite}>
          <NNotice tone="info">{strings.home.signInPrompt}</NNotice>
          <NButton label={strings.home.signInAction} variant="secondary" onPress={() => router.push('/cuenta')} />
        </View>
      ) : null}

      {error ? <LoadError kind={error} onRetry={retry} /> : null}
      {!loaded && !error ? <NNotice tone="loading">{strings.explore.loading}</NNotice> : null}

      {loaded && section !== null ? (
        <NSection
          title={strings.home.fromCatalog}
          caption={strings.home.fromCatalogCaption(loaded.works.length)}
          trailing={<NTabs options={options} value={section} onChange={setSection} layout="wrap" compact />}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -gutter }}
            contentContainerStyle={[styles.shelf, { paddingHorizontal: gutter }]}>
            {shelf.map((work) => (
              <NWorkTile key={work.id} work={work} width={shelfCover} />
            ))}
          </ScrollView>
          <NButton
            label={strings.home.exploreAll}
            variant="secondary"
            onPress={() => router.push('/explorar')}
          />
        </NSection>
      ) : null}

      <View style={styles.notes}>
        <NText variant="meta">{strings.home.noFeedNote}</NText>
        <CoverCredit works={shelf} />
      </View>
    </NScreen>
  );
}

const styles = StyleSheet.create({
  shelf: { gap: space[3], alignItems: 'flex-start' },
  invite: { gap: space[3] },
  notes: { gap: space[2] },
});
