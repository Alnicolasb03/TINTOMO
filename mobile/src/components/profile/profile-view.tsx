import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  ActivityItem,
  ListCard,
  ReviewCard,
  VisibilityPicker,
} from '@/components/community/social-cards';
import { AppText } from '@/components/app-text';
import { CoverArt } from '@/components/cover-art';
import { dotSize } from '@/components/generated-cover';
import { Section } from '@/components/section';
import { Avatar } from '@/components/ui/avatar';
import { Button, EmptyState, StatCounter, Tag } from '@/components/ui/primitives';
import { SegmentedControl } from '@/components/ui/segmented-control';
import {
  canViewCollection,
  favoriteWorks,
  followerIds,
  followingIds,
  isFollowing,
  MAX_FAVORITES,
  readerStats,
  visibleActivity,
  visibleLists,
  visibleReviews,
  type UserProfile,
} from '@/domain/social';
import { strings } from '@/i18n/es';
import { decimal } from '@/i18n/format';
import { artFor } from '@/visual/art';
import { useDemoSession } from '@/state/demo-session';
import { PressArea } from '@/components/ui/press-area';
import { color, CONTENT_MAX_WIDTH, space, TOUCH_TARGET, type InkName } from '@/theme/tokens';

type ProfileTab = 'reviews' | 'lists' | 'activity';

const TABS: readonly { value: ProfileTab; label: string }[] = [
  { value: 'reviews', label: strings.profile.tabReviews },
  { value: 'lists', label: strings.profile.tabLists },
  { value: 'activity', label: strings.profile.tabActivity },
];

/** Cabecera opcional generada: una banda de trama con la tinta de la persona. */
function ProfileBanner({ ink, userId }: { ink: InkName; userId: string }) {
  const art = artFor('banner', userId);
  if (art) return <Image source={art.source} resizeMode="cover" style={styles.banner} accessibilityElementsHidden />;

  return (
    <View style={styles.banner} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: 6 }, (_, row) => (
        <View key={row} style={styles.bannerRow}>
          {Array.from({ length: 34 }, (_, column) => {
            const size = dotSize(row, column % 6);
            return (
              <View key={column} style={styles.bannerCell}>
                <View
                  style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: color.ink[ink],
                    opacity: 0.55,
                  }}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Favorites({ profile, isOwner }: { profile: UserProfile; isOwner: boolean }) {
  const router = useRouter();
  const { data } = useDemoSession();
  const { width } = useWindowDimensions();
  const works = favoriteWorks(data, profile);
  const available = Math.min(width, CONTENT_MAX_WIDTH) - space[4] * 2;
  const coverWidth = Math.floor((available - space[2] * (MAX_FAVORITES - 1)) / MAX_FAVORITES);

  return (
    <Section title={isOwner ? strings.profile.ownFavorites : strings.profile.favorites}>
      {works.length === 0 ? (
        <EmptyState text={strings.profile.noFavorites} />
      ) : (
        <View style={styles.favorites}>
          {works.map((work, index) => (
            <PressArea
              key={work.id}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}. ${work.title}`}
              onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
              style={[styles.favorite, { width: coverWidth }]}>
              <CoverArt work={work} width={coverWidth} showTitle={false} />
              <AppText variant="label" style={styles.rank}>
                {index + 1}
              </AppText>
              <AppText variant="meta" numberOfLines={2} maxFontSizeMultiplier={1.1} style={styles.favoriteTitle}>
                {work.title}
              </AppText>
            </PressArea>
          ))}
        </View>
      )}
    </Section>
  );
}

export function ProfileView({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const { data, viewerId, toggleFollow, setReviewVisibility, setListVisibility } = useDemoSession();
  const [tab, setTab] = useState<ProfileTab>('reviews');

  const isOwner = profile.id === viewerId;
  const following = isFollowing(data, viewerId, profile.id);
  const followers = followerIds(data, profile.id).length;
  const stats = readerStats(data, viewerId, profile.id);
  const reviews = visibleReviews(data, viewerId, profile.id);
  const lists = visibleLists(data, viewerId, profile.id);
  const activity = visibleActivity(data, viewerId, profile.id).filter(
    (event) => event.visibility === 'public',
  );
  const collectionOpen = canViewCollection(profile, viewerId);
  const collectionNote = !isOwner
    ? strings.profile.foreignCollection
    : profile.collectionVisibility === 'public'
      ? strings.profile.ownCollectionPublic
      : strings.profile.ownCollectionPrivate;

  return (
    <>
      <View style={styles.identity}>
        {profile.showHeader ? <ProfileBanner ink={profile.ink} userId={profile.id} /> : null}
        <View style={[styles.identityRow, profile.showHeader && styles.overlap]}>
          <View style={styles.avatarRing}>
            <Avatar name={profile.displayName} ink={profile.ink} userId={profile.id} size={84} />
          </View>
          {isOwner ? (
            <Button
              label={strings.profile.edit}
              icon="create-outline"
              onPress={() => router.push('/editar-perfil')}
            />
          ) : (
            <Button
              label={following ? strings.profile.followingAction : strings.profile.follow}
              icon={following ? 'checkmark' : 'add'}
              variant={following ? 'outline' : 'primary'}
              selected={following}
              onPress={() => toggleFollow(profile.id)}
            />
          )}
        </View>
        <View style={styles.names}>
          <AppText variant="screenTitle" accessibilityRole="header">
            {profile.displayName}
          </AppText>
          <AppText variant="label">@{profile.handle}</AppText>
        </View>
        <AppText>{profile.bio}</AppText>
        <View style={styles.follows}>
          <AppText variant="meta">
            <AppText variant="body">{followers}</AppText> {strings.profile.followers(followers)}
          </AppText>
          <AppText variant="meta">
            <AppText variant="body">{followingIds(data, profile.id).length}</AppText>{' '}
            {strings.profile.followingCount}
          </AppText>
        </View>
      </View>

      <Favorites profile={profile} isOwner={isOwner} />

      <View style={styles.stats}>
        <View style={styles.statRow}>
          <StatCounter value={stats.finished} label={strings.profile.finished} />
          <StatCounter value={stats.reading} label={strings.profile.reading} />
          <StatCounter value={stats.reviews} label={strings.profile.reviews} />
          <StatCounter
            value={stats.averageRating === null ? '–' : decimal(stats.averageRating)}
            label={strings.profile.average}
          />
        </View>
        {!isOwner ? <AppText variant="meta">{strings.profile.publicOnly}</AppText> : null}
      </View>

      {collectionOpen ? (
        <PressArea
          accessibilityRole="button"
          accessibilityLabel={strings.profile.collection}
          onPress={() => router.push({ pathname: '/coleccion/[handle]', params: { handle: profile.handle } })}
          style={styles.collection}>
          <AppText variant="sectionTitle">{strings.profile.collection}</AppText>
          <Tag
            icon={profile.collectionVisibility === 'public' ? 'globe-outline' : 'lock-closed-outline'}
            label={collectionNote}
          />
        </PressArea>
      ) : null}

      <SegmentedControl options={TABS} value={tab} onChange={setTab} />

      {tab === 'reviews' ? (
        reviews.length === 0 ? (
          <EmptyState text={strings.profile.noReviews} />
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              showAuthor={false}
              footer={
                isOwner ? (
                  <VisibilityPicker
                    subject={strings.profile.reviewOf(data.works.find((work) => work.id === review.workId)?.title ?? '')}
                    value={review.visibility}
                    onChange={(value) => setReviewVisibility(review.id, value)}
                  />
                ) : null
              }
            />
          ))
        )
      ) : null}

      {tab === 'lists' ? (
        lists.length === 0 ? (
          <EmptyState text={strings.profile.noLists} />
        ) : (
          lists.map((list) => (
            <ListCard
              key={list.id}
              list={list}
              showOwner={false}
              footer={
                isOwner ? (
                  <VisibilityPicker
                    subject={list.title}
                    value={list.visibility}
                    onChange={(value) => setListVisibility(list.id, value)}
                  />
                ) : null
              }
            />
          ))
        )
      ) : null}

      {tab === 'activity' ? (
        activity.length === 0 ? (
          <EmptyState text={strings.profile.noActivity} />
        ) : (
          activity.map((event) => <ActivityItem key={event.id} event={event} showActor={false} />)
        )
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  identity: { gap: space[4] },
  banner: { height: 96, overflow: 'hidden', backgroundColor: color.bg.surface, marginHorizontal: -space[4] },
  bannerRow: { flexDirection: 'row' },
  bannerCell: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space[4],
  },
  overlap: { marginTop: -52 },
  avatarRing: { padding: 4, backgroundColor: color.bg.base, borderRadius: 50 },
  names: { gap: space[1] },
  follows: { flexDirection: 'row', gap: space[6] },
  favorites: { flexDirection: 'row', gap: space[2] },
  favorite: { gap: space[1] },
  rank: { color: color.accent.primary },
  favoriteTitle: { fontSize: 11, lineHeight: 14 },
  stats: { gap: space[2] },
  statRow: { flexDirection: 'row', gap: space[2] },
  collection: {
    minHeight: TOUCH_TARGET,
    gap: space[1],
    padding: space[4],
    backgroundColor: color.bg.surface,
    borderLeftWidth: 3,
    borderLeftColor: color.ink.cyan,
  },
});
