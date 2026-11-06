import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { WorkRow } from '@/components/work-row';
import { demoWorks } from '@/data/demo';
import type { FormatKey } from '@/domain/library';
import { strings } from '@/i18n/es';

const FORMATS: readonly FormatKey[] = ['manga', 'us', 'eu', 'graphicNovel'];

export default function ExploreScreen() {
  return (
    <Screen title={strings.explore.title} intro={strings.explore.intro}>
      {FORMATS.map((format) => (
        <Section key={format} title={strings.format[format]}>
          {demoWorks
            .filter((work) => work.format === format)
            .map((work) => (
              <WorkRow key={work.id} work={work} />
            ))}
        </Section>
      ))}
    </Screen>
  );
}
