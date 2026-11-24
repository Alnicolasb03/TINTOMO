import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NDivider } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import type { Edition, Work } from '@/domain/catalog';
import { sectionOf } from '@/domain/taxonomy';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyCollection } from '@/state/my-collection';
import { useMyReadings } from '@/state/my-readings';
import { space, TOUCH_TARGET } from '@/theme/tokens';

/**
 * Anotar algo que se quiere adquirir. Se puede querer una edición concreta o cualquiera.
 * Un deseo no es un ejemplar ni una lectura pendiente: son tres cosas distintas.
 */
export default function AddWishScreen() {
  const router = useRouter();
  const { status } = useAuth();
  const { catalog } = useMyReadings();
  const { wishlist, addWish, editionsOf } = useMyCollection();

  const [works, setWorks] = useState<Work[] | null>(null);
  const [loadError, setLoadError] = useState<DataErrorKind | null>(null);
  const [work, setWork] = useState<Work | null>(null);
  const [editions, setEditions] = useState<Edition[] | null>(null);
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
      <NScreen title={strings.myWishes.addTitle} demo={false} back>
        <NNotice tone="info">{strings.readings.signInPrompt}</NNotice>
        <NButton label={strings.readings.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  const add = async (editionId: string | null) => {
    if (!work || saving) return;
    setSaving(true);
    setSaveError(null);
    const result = await addWish(work.id, editionId);
    setSaving(false);
    if (result.ok) router.replace('/biblioteca');
    else setSaveError(result.kind);
  };

  // Paso 2: cualquier edición, o una concreta.
  if (work) {
    const already = wishlist.some((entry) => entry.workId === work.id);
    return (
      <NScreen title={strings.myWishes.confirmTitle} demo={false} back>
        <View style={styles.block}>
          <NText variant="workTitle">{work.title}</NText>
          <NText variant="meta">{strings.myWishes.confirmHint}</NText>
          {already ? <NNotice tone="info">{strings.myWishes.already}</NNotice> : null}
          {saveError ? <NNotice tone="error">{strings.errors[saveError]}</NNotice> : null}
          <NButton
            label={saving ? strings.readings.saving : strings.myWishes.anyEdition}
            busy={saving}
            onPress={() => add(null)}
          />
          {editions === null && !loadError ? <NNotice tone="loading">{strings.myCopies.editionsLoading}</NNotice> : null}
          {editions?.map((item, index) => (
            <View key={item.id}>
              {index > 0 ? <NDivider /> : null}
              <NPress
                accessibilityRole="button"
                accessibilityLabel={[item.title, item.publisher, item.isbn ? `ISBN ${item.isbn}` : null].filter(Boolean).join('. ')}
                disabled={saving}
                onPress={() => add(item.id)}
                style={styles.row}>
                <NText variant="workTitle">{item.title}</NText>
                <NText variant="meta">{[item.publisher, item.year > 0 ? String(item.year) : null].filter(Boolean).join(' · ')}</NText>
              </NPress>
            </View>
          ))}
          <NButton label={strings.myWishes.cancel} variant="secondary" disabled={saving} onPress={() => setWork(null)} />
        </View>
      </NScreen>
    );
  }

  // Paso 1: elegir la obra.
  return (
    <NScreen title={strings.myWishes.addTitle} demo={false} back>
      <NText variant="meta">{strings.myWishes.addIntro}</NText>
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
