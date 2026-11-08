import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CopyCard } from '@/components/library/library-cards';
import { Screen } from '@/components/screen';
import { EmptyState } from '@/components/ui/primitives';
import { byId } from '@/domain/catalog';
import { copiesOf, readingOf, worksOfCopy } from '@/domain/library';
import { canViewCollection } from '@/domain/social';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { space } from '@/theme/tokens';

export default function UserCollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { data, viewerId } = useDemoSession();
  const profile = data.profiles.find((item) => item.handle === handle);

  if (!profile || !canViewCollection(profile, viewerId)) {
    return (
      <Screen back>
        <EmptyState text={strings.collection.unavailable} />
      </Screen>
    );
  }

  const editions = byId(data.editions);
  const copies = copiesOf(data, profile.id);
  const isOwner = profile.id === viewerId;

  return (
    <Screen back title={strings.collection.title(profile.displayName)}>
      <View style={styles.cards}>
        {copies.length === 0 ? <EmptyState text={strings.collection.empty} /> : null}
        {copies.map((copy) => {
          const edition = editions.get(copy.editionId);
          const works = worksOfCopy(data, copy);
          const work = works[0];
          return edition && work ? (
            <CopyCard
              key={copy.id}
              // Las notas y el estado de lectura de un ejemplar ajeno no forman parte de lo compartido.
              copy={isOwner ? copy : { ...copy, note: null }}
              edition={edition}
              works={works}
              readingStatus={isOwner ? (readingOf(data, viewerId, work.id)?.status ?? null) : undefined}
            />
          ) : null;
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ cards: { gap: space[4] } });
