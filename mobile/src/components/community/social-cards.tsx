import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { GeneratedCover } from '@/components/generated-cover';
import { Avatar } from '@/components/ui/avatar';
import { Button, RatingStars, Tag, type IconName } from '@/components/ui/primitives';
import { byId } from '@/domain/catalog';
import type { ActivityEvent, ReadingList, Review, UserProfile } from '@/domain/social';
import { SELECTABLE_VISIBILITY, type Visibility } from '@/domain/visibility';
import { strings } from '@/i18n/es';
import { shortDate } from '@/i18n/format';
import { useDemoSession } from '@/state/demo-session';
import { colors, radius, spacing, TOUCH_TARGET } from '@/theme/tokens';

const VISIBILITY_ICON: Record<Visibility, IconName> = {
  public: 'globe-outline',
  followers: 'people-outline',
  private: 'lock-closed-outline',
};

export function VisibilityTag({ visibility }: { visibility: Visibility }) {
  return <Tag icon={VISIBILITY_ICON[visibility]} label={strings.visibility[visibility]} />;
}

/** Selector del propietario. Seguidores autorizados aún no se puede elegir. */
export function VisibilityPicker({ value, onChange, subject }: { value: Visibility; onChange: (value: Visibility) => void; subject: string }) {
  return (
    <View style={styles.picker} accessibilityRole="radiogroup" accessibilityLabel={`${strings.visibility.label}: ${subject}`}>
      {SELECTABLE_VISIBILITY.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={`${strings.visibility[option]}: ${subject}`}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option)}
            style={[styles.pickerOption, selected && styles.pickerSelected]}>
            <Tag icon={VISIBILITY_ICON[option]} label={strings.visibility[option]} />
          </Pressable>
        );
      })}
    </View>
  );
}

export function PersonLine({ profile, meta }: { profile: UserProfile; meta?: string }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${profile.displayName}, @${profile.handle}`}
      onPress={() => router.push({ pathname: '/usuario/[handle]', params: { handle: profile.handle } })}
      style={styles.person}>
      <Avatar name={profile.displayName} ink={profile.ink} size={36} />
      <View style={styles.personText}>
        <AppText variant="body" numberOfLines={1}>
          {profile.displayName}
        </AppText>
        <AppText variant="muted" numberOfLines={1}>
          @{profile.handle}
          {meta ? ` · ${meta}` : ''}
        </AppText>
      </View>
    </Pressable>
  );
}

function SpoilerGate({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState(false);
  if (revealed) {
    return (
      <View style={styles.spoiler}>
        {children}
        <Button label={strings.spoiler.hide} onPress={() => setRevealed(false)} />
      </View>
    );
  }
  return (
    <View style={styles.spoiler}>
      <AppText variant="muted">{strings.spoiler.warning}</AppText>
      <Button label={strings.spoiler.reveal} icon="eye-outline" onPress={() => setRevealed(true)} />
    </View>
  );
}

function WorkLink({ workId, children }: { workId: string; children: ReactNode }) {
  const router = useRouter();
  const { data } = useDemoSession();
  const work = data.works.find((item) => item.id === workId);
  if (!work) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={work.title}
      onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
      style={styles.workLink}>
      <GeneratedCover title={work.title} ink={work.ink} width={44} showTitle={false} />
      <View style={styles.workText}>
        <AppText variant="title" numberOfLines={2} style={styles.workTitle}>
          {work.title}
        </AppText>
        {children}
      </View>
    </Pressable>
  );
}

interface ReviewCardProps {
  review: Review;
  /** Oculta la autoría cuando la tarjeta ya está en el perfil de esa persona. */
  showAuthor?: boolean;
  footer?: ReactNode;
}

export function ReviewCard({ review, showAuthor = true, footer }: ReviewCardProps) {
  const { data } = useDemoSession();
  const author = data.profiles.find((profile) => profile.id === review.authorId);

  return (
    <View style={styles.card}>
      {showAuthor && author ? <PersonLine profile={author} meta={shortDate(review.createdOn)} /> : null}
      <WorkLink workId={review.workId}>
        <RatingStars rating={review.rating} />
      </WorkLink>
      {review.hasSpoilers ? (
        <SpoilerGate>
          <AppText>{review.body}</AppText>
        </SpoilerGate>
      ) : (
        <AppText>{review.body}</AppText>
      )}
      <View style={styles.tags}>
        {footer ? null : <VisibilityTag visibility={review.visibility} />}
        {review.hasSpoilers ? <Tag icon="warning-outline" label={strings.spoiler.badge} tone="alert" /> : null}
      </View>
      {footer}
    </View>
  );
}

interface ListCardProps {
  list: ReadingList;
  showOwner?: boolean;
  footer?: ReactNode;
}

export function ListCard({ list, showOwner = true, footer }: ListCardProps) {
  const router = useRouter();
  const { data } = useDemoSession();
  const owner = data.profiles.find((profile) => profile.id === list.ownerId);
  const works = byId(data.works);

  return (
    <View style={styles.card}>
      {showOwner && owner ? <PersonLine profile={owner} meta={shortDate(list.createdOn)} /> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={list.title}
        onPress={() => router.push({ pathname: '/lista/[id]', params: { id: list.id } })}
        style={styles.listBody}>
        <View style={styles.stack}>
          {list.workIds.slice(0, 4).map((id, index) => {
            const work = works.get(id);
            return work ? (
              <View key={id} style={index > 0 && styles.stacked}>
                <GeneratedCover title={work.title} ink={work.ink} width={52} showTitle={false} />
              </View>
            ) : null;
          })}
        </View>
        <AppText variant="title">{list.title}</AppText>
        <AppText variant="muted">{list.description}</AppText>
      </Pressable>
      <View style={styles.tags}>
        {footer ? null : <VisibilityTag visibility={list.visibility} />}
        <Tag icon="albums-outline" label={strings.list.works(list.workIds.length)} />
      </View>
      {footer}
    </View>
  );
}

export function ActivityItem({ event, showActor = true }: { event: ActivityEvent; showActor?: boolean }) {
  const { data } = useDemoSession();
  const actor = data.profiles.find((profile) => profile.id === event.actorId);
  const date = shortDate(event.createdOn);

  if (showActor && event.type === 'review') {
    const review = data.reviews.find((item) => item.id === event.reviewId);
    return review ? <ReviewCard review={review} /> : null;
  }
  if (showActor && event.type === 'list') {
    const list = data.lists.find((item) => item.id === event.listId);
    return list ? <ListCard list={list} /> : null;
  }

  const verb = {
    review: strings.community.reviewed,
    list: strings.community.listed,
    finished: strings.community.finished,
    rated: strings.community.rated,
  }[event.type];
  const reviewedWork =
    event.type === 'review' ? data.reviews.find((item) => item.id === event.reviewId)?.workId : undefined;
  const workId = event.type === 'finished' || event.type === 'rated' ? event.workId : reviewedWork;
  const listTitle =
    event.type === 'list' ? data.lists.find((item) => item.id === event.listId)?.title : undefined;

  return (
    <View style={styles.card}>
      {showActor && actor ? (
        <PersonLine profile={actor} meta={date} />
      ) : (
        <AppText variant="label">{date}</AppText>
      )}
      <AppText variant="muted">{verb}</AppText>
      {workId ? (
        <WorkLink workId={workId}>{event.type === 'rated' ? <RatingStars rating={event.rating} /> : null}</WorkLink>
      ) : null}
      {listTitle ? <AppText variant="title">{listTitle}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.panel,
    borderRadius: radius.sm,
  },
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: TOUCH_TARGET },
  personText: { flex: 1 },
  workLink: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', minHeight: TOUCH_TARGET },
  workText: { flex: 1, gap: spacing.xs },
  workTitle: { fontSize: 17, lineHeight: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xs },
  spoiler: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.ink,
    borderLeftWidth: 3,
    borderLeftColor: colors.yellow,
  },
  listBody: { gap: spacing.sm },
  stack: { flexDirection: 'row' },
  stacked: { marginLeft: -14, borderLeftWidth: 2, borderLeftColor: colors.panel },
  picker: { flexDirection: 'row', gap: spacing.sm },
  pickerOption: {
    flex: 1,
    minHeight: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: radius.sm,
  },
  pickerSelected: { borderColor: colors.yellow, backgroundColor: colors.panelRaised },
});
