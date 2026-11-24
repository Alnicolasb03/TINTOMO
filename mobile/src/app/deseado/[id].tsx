import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NSection } from '@/components/nocturne/n-controls';
import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { useMyCollection } from '@/state/my-collection';
import { space } from '@/theme/tokens';

/** Un deseo propio. Solo se puede mirar y quitarlo, con confirmación. */
export default function WishScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status } = useAuth();
  const { wishlist, works, editions, phase, removeWish } = useMyCollection();
  const entry = wishlist.find((item) => item.id === id);
  const work = entry ? works.get(entry.workId) : undefined;
  const edition = entry?.editionId ? editions.get(entry.editionId) : undefined;

  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<DataErrorKind | null>(null);

  if (status !== 'signedIn') {
    return (
      <NScreen title={strings.library.wanted} demo={false} back>
        <NNotice tone={status === 'expired' ? 'error' : 'info'}>
          {status === 'expired' ? strings.errors.expired : strings.readings.signInPrompt}
        </NNotice>
        <NButton label={strings.readings.signInAction} onPress={() => router.push('/cuenta')} />
      </NScreen>
    );
  }

  if (!entry) {
    return (
      <NScreen title={strings.library.wanted} demo={false} back>
        <NNotice tone={phase === 'loading' ? 'loading' : 'info'}>
          {phase === 'loading' ? strings.myWishes.loading : strings.myWishes.empty}
        </NNotice>
      </NScreen>
    );
  }

  const confirmRemove = async () => {
    if (removing) return;
    setRemoving(true);
    setError(null);
    const result = await removeWish(entry.id);
    setRemoving(false);
    if (result.ok) router.replace('/biblioteca');
    else setError(result.kind);
  };

  return (
    <NScreen title={strings.library.wanted} demo={false} back>
      <View style={styles.block}>
        <NText variant="workTitle">{work?.title ?? strings.readings.workUnavailable}</NText>
        <NText variant="meta">
          {strings.library.wantedEdition(edition ? edition.title : strings.library.wantedAnyEdition)}
        </NText>
        <NText variant="meta">{strings.library.wantedHint}</NText>
      </View>
      {error ? <NNotice tone="error">{strings.errors[error]}</NNotice> : null}
      {asking ? (
        <NSection title={strings.myWishes.removeConfirmTitle}>
          <NText variant="meta">{strings.myWishes.removeConfirmHint}</NText>
          <NButton
            label={removing ? strings.readings.removing : strings.myWishes.removeConfirm}
            busy={removing}
            onPress={confirmRemove}
          />
          <NButton label={strings.myWishes.removeCancel} variant="secondary" disabled={removing} onPress={() => setAsking(false)} />
        </NSection>
      ) : (
        <NButton
          label={strings.myWishes.removeAction}
          variant="secondary"
          disabled={removing}
          onPress={() => {
            setError(null);
            setAsking(true);
          }}
        />
      )}
    </NScreen>
  );
}

const styles = StyleSheet.create({ block: { gap: space[1] } });
