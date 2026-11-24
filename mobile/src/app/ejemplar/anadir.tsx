import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NChips, NDivider } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import type { Edition, Work } from '@/domain/catalog';
import type { CopyMedium } from '@/domain/library';
import { sectionOf } from '@/domain/taxonomy';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyCollection } from '@/state/my-collection';
import { useMyReadings } from '@/state/my-readings';
import { nocturne } from '@/theme/nocturne';
import { space, TOUCH_TARGET } from '@/theme/tokens';

const MEDIA: readonly { value: CopyMedium; label: string }[] = [
  { value: 'physical', label: strings.library.physical },
  { value: 'digital', label: strings.library.digital },
];

/**
 * Registrar un ejemplar: primero la obra, después la EDICIÓN concreta, y por último el formato.
 * Elegir no guarda nada; solo guarda el botón de confirmar. Tener un ejemplar no marca nada como leído.
 */
export default function AddCopyScreen() {
  const router = useRouter();
  const { status } = useAuth();
  const { catalog } = useMyReadings();
  const { copies, saveCopy, editionsOf } = useMyCollection();

  const [works, setWorks] = useState<Work[] | null>(null);
  const [loadError, setLoadError] = useState<DataErrorKind | null>(null);
  const [work, setWork] = useState<Work | null>(null);
  const [editions, setEditions] = useState<Edition[] | null>(null);
  const [edition, setEdition] = useState<Edition | null>(null);
  const [medium, setMedium] = useState<CopyMedium>('physical');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<DataErrorKind | null>(null);

  useEffect(() => {
    if (status !== 'signedIn') return;
    let alive = true;
    catalog()
      .then((result) => {
        if (!alive) return;
        if (result.ok) setWorks(result.works);
        else setLoadError(result.kind);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [status, catalog]);

  // Las ediciones se piden al elegir la obra, no antes: son de esa obra.
  useEffect(() => {
    if (!work) return;
    let alive = true;
    editionsOf(work.id)
      .then((result) => {
        if (!alive) return;
        if (result.ok) setEditions(result.editions);
        else setLoadError(result.kind);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [work, editionsOf]);

  if (status !== 'signedIn') {
    return (
      <NScreen title={strings.myCopies.addTitle} demo={false} back>
        <NNotice tone="info">{strings.readings.signInPrompt}</NNotice>
        <NButton label={strings.readings.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  const save = async () => {
    if (!edition || saving) return;
    setSaving(true);
    setSaveError(null);
    const result = await saveCopy({ editionId: edition.id, medium, note });
    setSaving(false);
    // Solo se vuelve si el servidor devolvió la fila guardada.
    if (result.ok) router.replace('/biblioteca');
    else setSaveError(result.kind);
  };

  // Paso 3: confirmar lo elegido.
  if (work && edition) {
    const already = copies.some((copy) => copy.editionId === edition.id && copy.medium === medium);
    return (
      <NScreen title={strings.myCopies.confirmTitle} demo={false} back>
        <View style={styles.block}>
          <NText variant="workTitle">{edition.title}</NText>
          <NText variant="meta">{[edition.publisher, edition.year > 0 ? String(edition.year) : null].filter(Boolean).join(' · ')}</NText>
          {edition.isbn ? <NText variant="meta">{`ISBN ${edition.isbn}`}</NText> : null}
          <NText variant="meta">{strings.myCopies.medium}</NText>
          <NChips options={MEDIA} value={medium} onChange={setMedium} layout="wrap" />
          <NField label={strings.myCopies.note} hint={strings.myCopies.noteHint} value={note} onChangeText={setNote} multiline />
          {already ? <NNotice tone="info">{strings.myCopies.alreadyOwned}</NNotice> : null}
          {saveError ? <NNotice tone="error">{strings.errors[saveError]}</NNotice> : null}
          <NButton label={saving ? strings.readings.saving : strings.myCopies.confirm} busy={saving} onPress={save} />
          <NButton
            label={strings.myCopies.cancel}
            variant="secondary"
            disabled={saving}
            onPress={() => {
              setEdition(null);
              setSaveError(null);
            }}
          />
        </View>
      </NScreen>
    );
  }

  // Paso 2: elegir la edición de la obra.
  if (work) {
    return (
      <NScreen title={strings.myCopies.chooseEdition} demo={false} back>
        <View style={styles.block}>
          <NText variant="workTitle">{work.title}</NText>
          {editions === null && !loadError ? <NNotice tone="loading">{strings.myCopies.editionsLoading}</NNotice> : null}
          {loadError ? <NNotice tone="error">{strings.errors[loadError]}</NNotice> : null}
          {editions?.length === 0 ? <NNotice tone="info">{strings.myCopies.noEditions}</NNotice> : null}
          {editions?.map((item, index) => (
            <View key={item.id}>
              {index > 0 ? <NDivider /> : null}
              <NPress
                accessibilityRole="button"
                accessibilityLabel={[item.title, item.publisher, item.isbn ? `ISBN ${item.isbn}` : null].filter(Boolean).join('. ')}
                onPress={() => setEdition(item)}
                style={styles.row}>
                <NText variant="workTitle">{item.title}</NText>
                <NText variant="meta">{[item.publisher, item.year > 0 ? String(item.year) : null].filter(Boolean).join(' · ')}</NText>
                {item.isbn ? <NText variant="meta">{`ISBN ${item.isbn}`}</NText> : null}
              </NPress>
            </View>
          ))}
          <NButton label={strings.myCopies.cancel} variant="secondary" onPress={() => setWork(null)} />
        </View>
      </NScreen>
    );
  }

  // Paso 1: elegir la obra.
  return (
    <NScreen title={strings.myCopies.addTitle} demo={false} back>
      <NText variant="meta">{strings.myCopies.addIntro}</NText>
      {loadError ? <NNotice tone="error">{strings.errors[loadError]}</NNotice> : null}
      {works === null && !loadError ? <NNotice tone="loading">{strings.readings.catalogLoading}</NNotice> : null}
      {works?.length === 0 ? <NNotice tone="info">{strings.readings.catalogEmpty}</NNotice> : null}
      {works?.map((item, index) => {
        const section = strings.sectionItem[sectionOf(item) ?? 'other'];
        const byline = [item.creators.join(', '), section].filter(Boolean).join(' · ');
        return (
          <View key={item.id}>
            {index > 0 ? <NDivider /> : null}
            <NPress
              accessibilityRole="button"
              accessibilityLabel={[item.title, byline, strings.readings.addChoose].filter(Boolean).join('. ')}
              onPress={() => {
                setEditions(null);
                setWork(item);
              }}
              style={styles.row}>
              <NText variant="workTitle">{item.title}</NText>
              <NText variant="meta">{byline}</NText>
            </NPress>
          </View>
        );
      })}
    </NScreen>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  row: { minHeight: TOUCH_TARGET, paddingVertical: space[3], gap: space[1] },
});

export const unstable_settings = { backgroundColor: nocturne.bg.canvas };
