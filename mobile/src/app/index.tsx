import { ScrollView, StyleSheet } from 'react-native';

import { GeneratedCover } from '@/components/generated-cover';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { WorkRow } from '@/components/work-row';
import { byId } from '@/domain/catalog';
import { readingLogsOf } from '@/domain/library';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { spacing } from '@/theme/tokens';

export default function HomeScreen() {
  const { data, viewerId } = useDemoSession();
  const works = byId(data.works);
  const current = readingLogsOf(data, viewerId).filter((entry) => entry.status === 'reading');

  return (
    <Screen title={strings.home.title}>
      <Section title={strings.home.continueReading}>
        {current.map((entry) => {
          const work = works.get(entry.workId);
          return work ? (
            <WorkRow key={work.id} work={work} detail={strings.readingStatus.reading} />
          ) : null;
        })}
      </Section>
      <Section title={strings.home.newInSpain}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.covers}>
          {data.works.map((work) => (
            <GeneratedCover key={work.id} title={work.title} ink={work.ink} />
          ))}
        </ScrollView>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({ covers: { gap: spacing.sm } });
