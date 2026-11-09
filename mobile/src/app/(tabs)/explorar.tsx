import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { WorkRow } from '@/components/work-row';
import { SECTIONS, sectionOf } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';

/** Dos grandes apartados: Cómics y Manga. Origen y formato quedan como metadatos de cada obra. */
export default function ExploreScreen() {
  const { data } = useDemoSession();

  return (
    <Screen title={strings.explore.title} intro={strings.explore.intro}>
      {SECTIONS.map((section) => (
        <Section key={section} title={strings.section[section]}>
          {data.works
            .filter((work) => sectionOf(work) === section)
            .map((work) => (
              <WorkRow key={work.id} work={work} />
            ))}
        </Section>
      ))}
    </Screen>
  );
}
