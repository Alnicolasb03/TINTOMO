import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NChips, NSection } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import type { CopyMedium } from '@/domain/library';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyCollection } from '@/state/my-collection';
import { space } from '@/theme/tokens';

const MEDIA: readonly { value: CopyMedium; label: string }[] = [
  { value: 'physical', label: strings.library.physical },
  { value: 'digital', label: strings.library.digital },
];

/** Un ejemplar propio: cambiar su formato y su nota, o quitarlo con confirmación. */
export default function EditCopyScreen() {
  const router = useRouter();
  const { copyId } = useLocalSearchParams<{ copyId: string }>();
  const { status } = useAuth();
  const { copies, editions, phase, saveCopy, removeCopy } = useMyCollection();
  const copy = copies.find((item) => item.id === copyId);
  const edition = copy ? editions.get(copy.editionId) : undefined;

  const [medium, setMedium] = useState<CopyMedium>(copy?.medium ?? 'physical');
  const [note, setNote] = useState(copy?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<DataErrorKind | null>(null);
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);

  if (status !== 'signedIn') {
    return (
      <NScreen title={strings.myCopies.editTitle} demo={false} back>
        <NNotice tone={status === 'expired' ? 'error' : 'info'}>
          {status === 'expired' ? strings.errors.expired : strings.readings.signInPrompt}
        </NNotice>
        <NButton label={strings.readings.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  if (!copy) {
    return (
      <NScreen title={strings.myCopies.editTitle} demo={false} back>
        <NNotice tone={phase === 'loading' ? 'loading' : 'info'}>
          {phase === 'loading' ? strings.myCopies.loading : strings.myCopies.notFound}
        </NNotice>
      </NScreen>
    );
  }

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    const result = await saveCopy({ id: copy.id, editionId: copy.editionId, medium, note });
    setBusy(false);
    // Solo se dice «guardado» si el servidor devolvió la fila.
    if (result.ok) setSaved(true);
    else setError(result.kind);
  };

  const confirmRemove = async () => {
    if (removing) return;
    setRemoving(true);
    setError(null);
    const result = await removeCopy(copy.id);
    setRemoving(false);
    if (result.ok) router.replace('/biblioteca');
    else setError(result.kind);
  };

  return (
    <NScreen title={strings.myCopies.editTitle} demo={false} back>
      <View style={styles.block}>
        <NText variant="workTitle">{edition?.title ?? strings.myCopies.editionUnavailable}</NText>
        {edition ? (
          <NText variant="meta">{[edition.publisher, edition.year > 0 ? String(edition.year) : null].filter(Boolean).join(' · ')}</NText>
        ) : null}
        {edition?.isbn ? <NText variant="meta">{`ISBN ${edition.isbn}`}</NText> : null}
      </View>
      <NSection title={strings.myCopies.medium}>
        <NChips
          options={MEDIA}
          value={medium}
          onChange={(next) => {
            setMedium(next);
            setSaved(false);
          }}
          layout="wrap"
        />
      </NSection>
      <NField
        label={strings.myCopies.note}
        hint={strings.myCopies.noteHint}
        value={note}
        onChangeText={(next) => {
          setNote(next);
          setSaved(false);
        }}
        multiline
      />
      <NButton label={busy ? strings.readings.saving : strings.myCopies.save} busy={busy} onPress={submit} />
      {saved ? <NNotice tone="success">{strings.myCopies.saved}</NNotice> : null}
      {error ? <NNotice tone="error">{strings.errors[error]}</NNotice> : null}
      {asking ? (
        <NSection title={strings.myCopies.removeConfirmTitle}>
          <NText variant="meta">{strings.myCopies.removeConfirmHint}</NText>
          <NButton
            label={removing ? strings.readings.removing : strings.myCopies.removeConfirm}
            busy={removing}
            onPress={confirmRemove}
          />
          <NButton label={strings.myCopies.removeCancel} variant="secondary" disabled={removing} onPress={() => setAsking(false)} />
        </NSection>
      ) : (
        <NButton
          label={strings.myCopies.removeAction}
          variant="secondary"
          disabled={busy || removing}
          onPress={() => {
            setSaved(false);
            setError(null);
            setAsking(true);
          }}
        />
      )}
    </NScreen>
  );
}

const styles = StyleSheet.create({ block: { gap: space[1] } });
