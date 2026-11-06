import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { GeneratedCover } from '@/components/generated-cover';
import { ProgressBar, Tag } from '@/components/ui/primitives';
import type { Edition, Work } from '@/domain/catalog';
import {
  progressRatio,
  type Copy,
  type ReadingLog,
  type ReadingStatus,
  type WishlistEntry,
} from '@/domain/library';
import { strings } from '@/i18n/es';
import { colors, radius, spacing } from '@/theme/tokens';

const COVER_WIDTH = 68;

function Card({ work, children, label }: { work: Work; children: ReactNode; label: string }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
      style={styles.card}>
      <GeneratedCover title={work.title} ink={work.ink} width={COVER_WIDTH} showTitle={false} />
      <View style={styles.body}>
        <AppText variant="title" numberOfLines={2} style={styles.title}>
          {work.title}
        </AppText>
        <AppText variant="muted" numberOfLines={1}>
          {work.creators.join(', ')} · {strings.format[work.format]}
        </AppText>
        {children}
      </View>
    </Pressable>
  );
}

export function progressText(log: ReadingLog): string | null {
  if (!log.progress) return null;
  const { current, total, unit } = log.progress;
  if (current === 0) return unit === 'volumes' ? strings.progress.notStarted(total) : null;
  return strings.progress[unit](current, total);
}

const STATUS_ICON = {
  reading: 'book-outline',
  finished: 'checkmark-circle-outline',
  pending: 'time-outline',
  paused: 'pause-circle-outline',
  abandoned: 'close-circle-outline',
} as const satisfies Record<ReadingStatus, string>;

interface ReadingCardProps {
  log: ReadingLog;
  work: Work;
  owned: boolean;
  wanted: boolean;
}

export function ReadingCard({ log, work, owned, wanted }: ReadingCardProps) {
  const ratio = progressRatio(log);
  const detail = progressText(log);
  const status = strings.readingStatus[log.status];
  const ownership = owned ? strings.library.owned : strings.library.notOwned;
  const showBar = ratio !== null && ratio > 0 && log.status !== 'finished';

  return (
    <Card work={work} label={`${work.title}. ${status}. ${ownership}`}>
      <Tag icon={STATUS_ICON[log.status]} label={status} />
      {showBar ? <ProgressBar ratio={ratio} ink={work.ink} muted={log.status !== 'reading'} /> : null}
      {detail ? <AppText variant="muted">{detail}</AppText> : null}
      <View style={styles.tags}>
        <Tag icon={owned ? 'albums-outline' : 'remove-outline'} label={ownership} />
        {wanted ? <Tag icon="bookmark-outline" label={strings.library.wantedTag} tone="alert" /> : null}
      </View>
    </Card>
  );
}

interface CopyCardProps {
  copy: Copy;
  edition: Edition;
  work: Work;
  /** null cuando quien mira no debe conocer el estado de lectura. */
  readingStatus: ReadingStatus | null | undefined;
}

export function CopyCard({ copy, edition, work, readingStatus }: CopyCardProps) {
  const medium = copy.medium === 'physical' ? strings.library.physical : strings.library.digital;
  const reading =
    readingStatus === undefined
      ? null
      : readingStatus === null
        ? strings.library.notStarted
        : strings.readingStatus[readingStatus];

  return (
    <Card work={work} label={`${edition.title}. ${medium}`}>
      <AppText variant="body" numberOfLines={2}>
        {edition.title}
      </AppText>
      <AppText variant="muted" numberOfLines={1}>
        {strings.binding[edition.binding]} · {edition.publisher} · {edition.year}
      </AppText>
      <View style={styles.tags}>
        <Tag icon={copy.medium === 'physical' ? 'book-outline' : 'tablet-portrait-outline'} label={medium} />
        {edition.workIds.length > 1 ? <Tag icon="layers-outline" label={strings.library.collected} /> : null}
        {reading ? <Tag label={reading} /> : null}
      </View>
      {copy.note ? <AppText variant="muted">{copy.note}</AppText> : null}
    </Card>
  );
}

export function WishCard({ entry, work, edition }: { entry: WishlistEntry; work: Work; edition: Edition | null }) {
  return (
    <Card work={work} label={`${work.title}. ${strings.library.wantedTag}`}>
      <Tag icon="bookmark-outline" label={strings.library.wantedTag} tone="alert" />
      <AppText variant="muted" numberOfLines={1}>
        {entry.editionId && edition ? edition.title : strings.library.wantedAnyEdition}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.sm,
    backgroundColor: colors.panel,
    borderRadius: radius.sm,
  },
  body: { flex: 1, gap: spacing.xs + 2, justifyContent: 'center' },
  title: { fontSize: 18, lineHeight: 23 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xs },
});
