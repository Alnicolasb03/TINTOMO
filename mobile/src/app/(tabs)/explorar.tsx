import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { CoverCredit } from '@/components/cover-credit';
import { NChips, NDivider } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { createSupabaseCatalog } from '@/data/repositories/supabase';
import { classifyError, type DataErrorKind } from '@/data/supabase/errors';
import { supabase } from '@/data/supabase/client';
import type { Work } from '@/domain/catalog';
import { matchesQuery } from '@/domain/search';
import { DEFAULT_SECTIONS, sectionOfIn, type CatalogSection } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { space, TOUCH_TARGET } from '@/theme/tokens';

const COVER_WIDTH = 52;
const ALL = 'all';

interface Loaded {
  works: Work[];
  sections: CatalogSection[];
}

/**
 * Explorar el catálogo real: buscar por título o autoría y filtrar por sección.
 *
 * **No hace falta sesión.** El catálogo publicado es legible sin cuenta, y la
 * política RLS es la que decide qué se ve: aquí no se filtra por permisos.
 *
 * Las secciones las trae el catálogo, no están escritas aquí: sacar una a la
 * luz, como «Manhwa y manhua», es cambiar un dato.
 */
export default function ExploreScreen() {
  const router = useRouter();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<string>(ALL);

  const load = useCallback(async (): Promise<Loaded | DataErrorKind> => {
    try {
      const catalog = createSupabaseCatalog(supabase());
      const [works, sections] = await Promise.all([catalog.listWorks(), catalog.listSections()]);
      // Sin secciones en el catálogo quedan las de serie: mejor filtrar por algo
      // que dejar la pantalla sin filtros.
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
      else setLoaded(result);
    });
    return () => {
      alive = false;
    };
  }, [load]);

  const retry = () => {
    setError(null);
    setLoaded(null);
    void load().then((result) => (typeof result === 'string' ? setError(result) : setLoaded(result)));
  };

  const options = useMemo(
    () => [
      { value: ALL, label: strings.common.allSections },
      ...(loaded?.sections ?? []).map((item) => ({ value: item.id, label: item.label })),
    ],
    [loaded],
  );

  const results = useMemo(() => {
    if (!loaded) return [];
    return loaded.works.filter(
      (work) =>
        matchesQuery(work, query) &&
        (section === ALL || sectionOfIn(work, loaded.sections)?.id === section),
    );
  }, [loaded, query, section]);

  return (
    <NScreen title={strings.explore.title} demo={false}>
      <NText variant="meta">{strings.explore.intro}</NText>

      <NField
        label={strings.explore.searchLabel}
        hint={strings.explore.searchHint}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
      />

      {error ? (
        <View style={styles.block}>
          <NNotice tone="error">{strings.errors[error] ?? strings.errors.unknown}</NNotice>
          <NButton label={strings.errors.retry} variant="secondary" onPress={retry} />
        </View>
      ) : null}

      {!loaded && !error ? <NNotice tone="loading">{strings.explore.loading}</NNotice> : null}

      {loaded ? (
        <>
          <NChips options={options} value={section} onChange={setSection} layout="wrap" />
          <NText variant="meta">{strings.explore.count(results.length, loaded.works.length)}</NText>

          {loaded.works.length === 0 ? <NNotice tone="info">{strings.explore.empty}</NNotice> : null}
          {loaded.works.length > 0 && results.length === 0 ? (
            <NNotice tone="info">{strings.explore.noResults}</NNotice>
          ) : null}

          <View>
            {results.map((work, index) => {
              const label = sectionOfIn(work, loaded.sections)?.label ?? strings.sectionItem.other;
              const byline = [work.creators.join(', '), label].filter(Boolean).join(' · ');
              return (
                <View key={work.id}>
                  {index > 0 ? <NDivider /> : null}
                  <NPress
                    accessibilityRole="button"
                    accessibilityLabel={`${work.title}. ${byline}`}
                    onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
                    style={styles.row}>
                    {/* Decorativa: la fila ya se nombra entera. */}
                    <CoverArt work={work} width={COVER_WIDTH} showTitle={false} decorative />
                    <View style={styles.rowText}>
                      <NText variant="workTitle">{work.title}</NText>
                      <NText variant="meta">{byline}</NText>
                    </View>
                  </NPress>
                </View>
              );
            })}
          </View>
          <CoverCredit works={results} />
        </>
      ) : null}
    </NScreen>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  row: {
    minHeight: TOUCH_TARGET,
    paddingVertical: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  rowText: { flex: 1, gap: space[1] },
});
