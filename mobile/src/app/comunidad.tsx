import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActivityItem, ListCard, ReviewCard } from '@/components/community/social-cards';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { EmptyState } from '@/components/ui/primitives';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { exploreFeed, followingFeed } from '@/domain/social';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { spacing } from '@/theme/tokens';

type CommunityView = 'following' | 'explore';

const VIEWS: readonly { value: CommunityView; label: string }[] = [
  { value: 'following', label: strings.community.following },
  { value: 'explore', label: strings.community.explore },
];

export default function CommunityScreen() {
  const { data, viewerId } = useDemoSession();
  const [view, setView] = useState<CommunityView>('following');
  const feed = followingFeed(data, viewerId);
  const { reviews, lists } = exploreFeed(data);

  return (
    <Screen title={strings.community.title} intro={strings.community.intro}>
      <SegmentedControl options={VIEWS} value={view} onChange={setView} />
      {view === 'following' ? (
        <View style={styles.feed}>
          {feed.length === 0 ? <EmptyState text={strings.community.emptyFollowing} /> : null}
          {feed.map((event) => (
            <ActivityItem key={event.id} event={event} />
          ))}
        </View>
      ) : (
        <>
          <Section title={strings.community.reviews}>
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </Section>
          <Section title={strings.community.lists}>
            {lists.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </Section>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ feed: { gap: spacing.md } });
