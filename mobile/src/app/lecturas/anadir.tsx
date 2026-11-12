import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NDivider } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import type { Work } from '@/domain/catalog';
import { sectionOf } from '@/domain/taxonomy';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyReadings } from '@/state/my-readings';
import { nocturne } from '@/theme/nocturne';
import { space, TOUCH_TARGET } from '@/theme/tokens';

/** Elegir una obra publicada para empezar a registrar su lectura. No crea ejemplares. */
export default function AddReadingScreen() {
  const router = useRouter();
  const { status } = useAuth();
  const { logs, save, catalog } = useMyReadings();
  const [loaded, setLoaded] = useState<{ works: Work[] } | { error: DataErrorKind } | null>(null);
  const [saveError, setSaveError] = useState<DataErrorKind | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const added = new Set(logs.map((log) => log.workId));
  const works = loaded && 'works' in loaded ? loaded.works : null;
  const error = saveError ?? (loaded && 'error' in loaded ? loaded.error : null);

  // El estado solo cambia al llegar la respuesta del servidor.
  useEffect(() => {
    if (status !== 'signedIn') return;
    let alive = true;
    catalog()
      .then((result) => alive && setLoaded(result.ok ? { works: result.works } : { error: result.kind }))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [status, catalog]);

  const load = () => {
    setLoaded(null);
    setSaveError(null);
    catalog()
      .then((result) => setLoaded(result.ok ? { works: result.works } : { error: result.kind }))
      .catch(() => undefined);
  };

  const add = async (work: Work) => {
    setSaving(work.id);
    setSaveError(null);
    const result = await save({ workId: work.id, status: 'pending', progress: null, visibility: 'private' });
    setSaving(null);
    if (result.ok) router.replace({ pathname: '/lecturas/[workId]', params: { workId: work.id, nuevo: '1' } });
    else setSaveError(result.kind);
  };

  if (status !== 'signedIn') {
    return (
      <NScreen title={strings.readings.addTitle} demo={false} back>
        <NNotice tone="info">{strings.readings.signInPrompt}</NNotice>
        <NButton label={strings.readings.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  return (
    <NScreen title={strings.readings.addTitle} demo={false} back>
      <NText variant="meta">{strings.readings.addIntro}</NText>
      {error ? (
        <View style={styles.block}>
          <NNotice tone="error">{strings.errors[error]}</NNotice>
          {error !== 'expired' ? <NButton label={strings.errors.retry} variant="secondary" onPress={load} /> : null}
        </View>
      ) : null}
      {works === null && !error ? <NNotice tone="loading">{strings.readings.catalogLoading}</NNotice> : null}
      {works?.length === 0 ? <NNotice tone="info">{strings.readings.catalogEmpty}</NNotice> : null}
      {works && works.length > 0 ? (
        <View>
          {works.map((work, index) => {
            const already = added.has(work.id);
            const section = strings.sectionItem[sectionOf(work) ?? 'other'];
            const byline = [work.creators.join(', '), section].filter(Boolean).join(' · ');
            return (
              <View key={work.id}>
                {index > 0 ? <NDivider /> : null}
                <NPress
                  accessibilityRole="button"
                  accessibilityLabel={[work.title, byline, already ? strings.readings.alreadyAdded : null].filter(Boolean).join('. ')}
                  accessibilityState={{ disabled: already || saving !== null, busy: saving === work.id }}
                  disabled={already || saving !== null}
                  onPress={() => add(work)}
                  style={styles.row}>
                  <NText variant="workTitle">{work.title}</NText>
                  <NText variant="meta">{byline}</NText>
                  {already ? (
                    <NText variant="metaStrong" style={{ color: nocturne.accent.primary }}>
                      {strings.readings.alreadyAdded}
                    </NText>
                  ) : null}
                  {saving === work.id ? <NText variant="meta">{strings.readings.saving}</NText> : null}
                </NPress>
              </View>
            );
          })}
        </View>
      ) : null}
    </NScreen>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  row: { minHeight: TOUCH_TARGET, paddingVertical: space[3], gap: space[1] },
});
