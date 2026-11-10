import { Fragment, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { NDivider, NSection, NTabs } from '@/components/nocturne/n-controls';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { NContinueRow, NEditorial, NWorkTile } from '@/components/nocturne/n-works';
import { byId } from '@/domain/catalog';
import { readingLogsOf } from '@/domain/library';
import { exploreFeed } from '@/domain/social';
import { SECTIONS, sectionOf, type SectionKey } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { useLayout } from '@/theme/layout';
import { gutterFor } from '@/theme/nocturne';
import { CONTENT_MAX_WIDTH, space } from '@/theme/tokens';

const SECTION_OPTIONS = SECTIONS.map((value) => ({ value, label: strings.section[value] }));

/**
 * Inicio · piloto «Biblioteca nocturna»: continuar leyendo, novedades de ejemplo por sección y
 * una selección editorial fija. Ningún bloque finge un recomendador ni novedades reales.
 */
export default function HomeScreen() {
  const { data, viewerId } = useDemoSession();
  const { width, shelfCover } = useLayout();
  const [section, setSection] = useState<SectionKey>('comics');
  const works = byId(data.works);
  const current = readingLogsOf(data, viewerId).filter((entry) => entry.status === 'reading');
  // Nunca la lista propia: una selección editorial viene de fuera.
  const editorial = exploreFeed(data).lists.find((list) => list.ownerId !== viewerId);
  const editorialWorks = (editorial?.workIds ?? []).flatMap((id) => works.get(id) ?? []);
  const gutter = gutterFor(width);
  const content = Math.min(width, CONTENT_MAX_WIDTH) - gutter * 2;
  const editorialCover = Math.floor((content - space[3] - 2 - space[2] * 2) / 3);
  const shelf = data.works.filter((work) => sectionOf(work) === section);

  return (
    <NScreen>
      {current.length > 0 ? (
        <NSection title={strings.home.continueReading}>
          <View>
            {current.map((entry, index) => {
              const work = works.get(entry.workId);
              return work ? (
                <Fragment key={entry.id}>
                  {index > 0 ? <NDivider /> : null}
                  <NContinueRow log={entry} work={work} />
                </Fragment>
              ) : null;
            })}
          </View>
        </NSection>
      ) : null}

      <NSection
        title={strings.home.newReleases}
        caption={strings.home.newReleasesCaption}
        trailing={<NTabs options={SECTION_OPTIONS} value={section} onChange={setSection} layout="wrap" compact />}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -gutter }}
          contentContainerStyle={[styles.shelf, { paddingHorizontal: gutter }]}>
          {shelf.map((work) => (
            <NWorkTile key={work.id} work={work} width={shelfCover} />
          ))}
        </ScrollView>
      </NSection>

      {editorial ? (
        <NSection title={strings.home.discover}>
          <NEditorial list={editorial} works={editorialWorks} coverWidth={editorialCover} />
        </NSection>
      ) : null}

      <View style={styles.notes}>
        <NText variant="meta">{strings.demo}</NText>
        <NText variant="meta">{strings.home.coverNote}</NText>
      </View>
    </NScreen>
  );
}

const styles = StyleSheet.create({
  shelf: { gap: space[3], alignItems: 'flex-start' },
  notes: { gap: space[1] },
});
