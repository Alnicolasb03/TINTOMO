import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ReviewCard } from '@/components/community/social-cards';
import { AppText } from '@/components/app-text';
import { CoverArt } from '@/components/cover-art';
import { progressText } from '@/components/library/library-cards';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { EmptyState, ProgressBar, Tag } from '@/components/ui/primitives';
import { byId } from '@/domain/catalog';
import { copiesOf, progressRatio, readingOf, wantsWork } from '@/domain/library';
import { exploreFeed } from '@/domain/social';
import { sectionOf } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { space } from '@/theme/tokens';

export default function WorkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, viewerId } = useDemoSession();
  const work = data.works.find((item) => item.id === id);

  if (!work) {
    return (
      <Screen back>
        <EmptyState text={strings.work.notFound} />
      </Screen>
    );
  }

  const editions = data.editions.filter((edition) => edition.workIds.includes(work.id));
  const editionIndex = byId(editions);
  const copies = copiesOf(data, viewerId).filter((copy) => editionIndex.has(copy.editionId));
  const log = readingOf(data, viewerId, work.id);
  const ratio = log ? progressRatio(log) : null;
  const detail = log ? progressText(log) : null;
  const reviews = exploreFeed(data).reviews.filter((review) => review.workId === work.id);

  return (
    <Screen back>
      <View style={styles.hero}>
        <CoverArt work={work} width={120} showTitle={false} />
        <View style={styles.heroText}>
          <AppText variant="screenTitle" accessibilityRole="header">
            {work.title}
          </AppText>
          <AppText variant="meta">{work.creators.join(', ')}</AppText>
          <AppText variant="label">
            {[strings.sectionItem[sectionOf(work) ?? 'other'], strings.tradition[work.tradition], ...work.workFormats.map((format) => strings.workFormat[format])]
              .filter((label, index, all) => label && all.indexOf(label) === index)
              .join(' · ')}
          </AppText>
        </View>
      </View>

      <Section title={strings.work.yourReading}>
        {log ? (
          <View style={styles.block}>
            <AppText>{strings.readingStatus[log.status]}</AppText>
            {ratio !== null && ratio > 0 && log.status !== 'finished' ? (
              <ProgressBar ratio={ratio} muted={log.status !== 'reading'} />
            ) : null}
            {detail ? <AppText variant="meta">{detail}</AppText> : null}
          </View>
        ) : (
          <AppText variant="meta">{strings.work.noReading}</AppText>
        )}
      </Section>

      <Section title={strings.work.yourCopies}>
        {copies.length === 0 ? <AppText variant="meta">{strings.work.noCopies}</AppText> : null}
        {copies.map((copy) => (
          <View key={copy.id} style={styles.block}>
            <AppText>{editionIndex.get(copy.editionId)?.title}</AppText>
            <AppText variant="meta">
              {copy.medium === 'physical' ? strings.library.physical : strings.library.digital}
            </AppText>
          </View>
        ))}
        {wantsWork(data, viewerId, work.id) ? (
          <Tag icon="bookmark-outline" label={strings.library.wantedTag} tone="alert" />
        ) : null}
      </Section>

      {editions.length > 0 ? (
        <Section title={strings.work.editions}>
          {editions.map((edition) => (
            <View key={edition.id} style={styles.block}>
              <AppText>{edition.title}</AppText>
              <AppText variant="meta">
                {strings.binding[edition.binding]} · {edition.publisher} · {edition.year}
              </AppText>
            </View>
          ))}
        </Section>
      ) : null}

      <Section title={strings.work.reviews}>
        {reviews.length === 0 ? <AppText variant="meta">{strings.work.noReviews}</AppText> : null}
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', gap: space[4], alignItems: 'flex-end' },
  heroText: { flex: 1, gap: space[1] },
  block: { gap: space[1] },
});
