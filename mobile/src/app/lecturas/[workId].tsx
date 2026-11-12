import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NChips, NSection } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { READING_STATUSES, type ReadingLog, type ReadingProgress, type ReadingStatus } from '@/domain/library';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyReadings } from '@/state/my-readings';
import { space } from '@/theme/tokens';

type Unit = ReadingProgress['unit'] | 'none';

const UNITS: readonly { value: Unit; label: string }[] = [
  { value: 'none', label: strings.readings.noProgress },
  { value: 'volumes', label: strings.readings.unitName.volumes },
  { value: 'chapters', label: strings.readings.unitName.chapters },
  { value: 'pages', label: strings.readings.unitName.pages },
];

const STATUS_OPTIONS = READING_STATUSES.map((value) => ({ value, label: strings.readingStatus[value] }));

/** Número entero positivo o null si no lo es; nada de decimales ni negativos. */
function wholeNumber(text: string): number | null {
  return /^\d+$/.test(text.trim()) ? Number(text.trim()) : null;
}

/** Estado y progreso de una lectura propia. Solo informa de que se guardó si el servidor lo confirma. */
export default function EditReadingScreen() {
  const router = useRouter();
  const { workId, nuevo } = useLocalSearchParams<{ workId: string; nuevo?: string }>();
  const { status: authStatus } = useAuth();
  const { logs, works, phase, save } = useMyReadings();
  const log = logs.find((item) => item.workId === workId);
  const work = works.get(workId ?? '');

  if (authStatus !== 'signedIn') {
    return (
      <NScreen title={strings.readings.editTitle} demo={false} back>
        <NNotice tone={authStatus === 'expired' ? 'error' : 'info'}>
          {authStatus === 'expired' ? strings.errors.expired : strings.readings.signInPrompt}
        </NNotice>
        <NButton label={strings.readings.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }
  if (!log) {
    return (
      <NScreen title={strings.readings.editTitle} demo={false} back>
        <NNotice tone={phase === 'loading' ? 'loading' : 'info'}>
          {phase === 'loading' ? strings.readings.loading : strings.readings.notFound}
        </NNotice>
      </NScreen>
    );
  }
  return <Editor key={log.id} log={log} title={work?.title ?? strings.readings.workUnavailable} fresh={nuevo === '1'} save={save} />;
}

function Editor({ log, title, fresh, save }: {
  log: ReadingLog;
  title: string;
  fresh: boolean;
  save: ReturnType<typeof useMyReadings>['save'];
}) {
  const [status, setStatus] = useState<ReadingStatus>(log.status);
  const [unit, setUnit] = useState<Unit>(log.progress?.unit ?? 'none');
  const [current, setCurrent] = useState(log.progress ? String(log.progress.current) : '');
  const [total, setTotal] = useState(log.progress ? String(log.progress.total) : '');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: true } | { ok: false; kind: DataErrorKind | 'local' } | null>(fresh ? { ok: true } : null);

  const submit = async () => {
    let progress: ReadingProgress | null = null;
    if (unit !== 'none') {
      const c = wholeNumber(current);
      const t = wholeNumber(total);
      if (c === null || t === null || t === 0 || c > t) {
        setResult({ ok: false, kind: 'local' });
        return;
      }
      progress = { unit, current: c, total: t };
    }
    setBusy(true);
    setResult(null);
    const saved = await save({ workId: log.workId, status, progress, visibility: log.visibility });
    setBusy(false);
    setResult(saved.ok ? { ok: true } : { ok: false, kind: saved.kind });
  };

  return (
    <NScreen title={strings.readings.editTitle} demo={false} back>
      <NText variant="workTitle" accessibilityRole="header">
        {title}
      </NText>
      <NSection title={strings.readings.status}>
        <NChips options={STATUS_OPTIONS} value={status} onChange={(next) => { setStatus(next); setResult(null); }} layout="wrap" />
      </NSection>
      <NSection title={strings.readings.progress}>
        <NChips options={UNITS} value={unit} onChange={(next) => { setUnit(next); setResult(null); }} layout="wrap" />
        {unit !== 'none' ? (
          <View style={styles.numbers}>
            <NField label={strings.readings.current} value={current} onChangeText={setCurrent} keyboardType="number-pad" inputMode="numeric" />
            <NField label={strings.readings.total} value={total} onChangeText={setTotal} keyboardType="number-pad" inputMode="numeric" />
          </View>
        ) : null}
      </NSection>
      <NButton label={busy ? strings.readings.saving : strings.readings.save} busy={busy} onPress={submit} />
      {result?.ok ? <NNotice tone="success">{strings.readings.saved}</NNotice> : null}
      {result && !result.ok ? (
        <NNotice tone="error">{result.kind === 'local' ? strings.readings.progressInvalid : strings.errors[result.kind]}</NNotice>
      ) : null}
    </NScreen>
  );
}

const styles = StyleSheet.create({ numbers: { gap: space[3] } });
