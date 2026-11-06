import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { WorkRow } from '@/components/work-row';
import type { FormatKey } from '@/domain/catalog';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';

const FORMATS: readonly FormatKey[] = ['manga', 'us', 'eu', 'graphicNovel'];

export default function ExploreScreen() {
  const { data } = useDemoSession();

  return (
    <Screen title={strings.explore.title} intro={strings.explore.intro}>
      {FORMATS.map((format) => (
        <Section key={format} title={strings.format[format]}>
          {data.works
            .filter((work) => work.format === format)
            .map((work) => (
              <WorkRow key={work.id} work={work} />
            ))}
        </Section>
      ))}
    </Screen>
  );
}
