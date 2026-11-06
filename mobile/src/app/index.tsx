import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { EditorialFeature } from '@/components/home/editorial-feature';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { AppHeader } from '@/components/ui/app-header';
import { Shelf } from '@/components/ui/shelf';
import { ProgressRow } from '@/components/work/progress-row';
import { WorkTile } from '@/components/work/work-tile';
import { byId } from '@/domain/catalog';
import { readingLogsOf } from '@/domain/library';
import { exploreFeed } from '@/domain/social';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { useLayout } from '@/theme/layout';
import { space } from '@/theme/tokens';

export default function HomeScreen() {
  const { data, viewerId } = useDemoSession();
  const { shelfCover } = useLayout();
  const works = byId(data.works);
  const current = readingLogsOf(data, viewerId).filter((entry) => entry.status === 'reading');
  // Nunca la lista propia: una selección editorial viene de fuera.
  const editorial = exploreFeed(data).lists.find((list) => list.ownerId !== viewerId);
  const editorialWorks = (editorial?.workIds ?? []).flatMap((id) => works.get(id) ?? []);

  return (
    <Screen header={<AppHeader />} gap={space[8]}>
      {current.length > 0 ? (
        <Section title={strings.home.continueReading}>
          <View style={styles.rows}>
            {current.map((entry) => {
              const work = works.get(entry.workId);
              return work ? <ProgressRow key={entry.id} log={entry} work={work} /> : null;
            })}
          </View>
        </Section>
      ) : null}

      <Section title={strings.home.newInSpain}>
        <Shelf>
          {data.works.map((work) => (
            <WorkTile key={work.id} work={work} width={shelfCover} />
          ))}
        </Shelf>
      </Section>

      {editorial ? (
        <Section title={strings.home.editorial}>
          <EditorialFeature list={editorial} works={editorialWorks} />
        </Section>
      ) : null}

      <View style={styles.notes}>
        <AppText variant="meta">{strings.demo}</AppText>
        <AppText variant="meta">{strings.home.coverNote}</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rows: { gap: space[3] },
  notes: { gap: space[1] },
});
