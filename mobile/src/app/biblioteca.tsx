import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CopyCard, ReadingCard, WishCard } from '@/components/library/library-cards';
import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { FilterChips } from '@/components/ui/filter-chips';
import { EmptyState, StatCounter } from '@/components/ui/primitives';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { byId, type FormatKey } from '@/domain/catalog';
import {
  copiesOf,
  countByStatus,
  filterCopies,
  filterReadings,
  filterWishlist,
  ownsWork,
  READING_STATUSES,
  readingLogsOf,
  readingOf,
  wantsWork,
  wishlistOf,
  worksOfCopy,
  type CollectionFilter,
  type FormatFilter,
  type StatusFilter,
} from '@/domain/library';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { spacing } from '@/theme/tokens';

type LibraryView = 'readings' | 'collection';

const VIEWS: readonly { value: LibraryView; label: string }[] = [
  { value: 'readings', label: strings.library.readings },
  { value: 'collection', label: strings.library.collection },
];

const FORMATS: readonly FormatKey[] = ['manga', 'us', 'eu', 'graphicNovel'];
const FORMAT_OPTIONS: readonly { value: FormatFilter; label: string }[] = [
  { value: 'all', label: strings.common.allFormats },
  ...FORMATS.map((value) => ({ value, label: strings.format[value] })),
];

interface ViewProps {
  format: FormatFilter;
  onFormatChange: (format: FormatFilter) => void;
}

function Readings({ format, onFormatChange }: ViewProps) {
  const { data, viewerId } = useDemoSession();
  const [status, setStatus] = useState<StatusFilter>('all');
  const works = byId(data.works);
  const logs = readingLogsOf(data, viewerId);
  const inFormat = filterReadings(logs, data.works, 'all', format);
  const counts = countByStatus(inFormat);
  const visible = filterReadings(logs, data.works, status, format);
  const options: readonly { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: strings.readingStatus.all, count: counts.all },
    ...READING_STATUSES.map((value) => ({
      value,
      label: strings.readingStatus[value],
      count: counts[value],
    })),
  ];

  return (
    <>
      <View style={styles.counters}>
        <StatCounter value={counts.finished} label={strings.readingStatus.finished} />
        <StatCounter value={counts.reading} label={strings.readingStatus.reading} />
        <StatCounter value={counts.pending} label={strings.readingStatus.pending} />
      </View>
      <FilterChips options={options} value={status} onChange={setStatus} />
      <FilterChips options={FORMAT_OPTIONS} value={format} onChange={onFormatChange} />
      <View style={styles.cards}>
        {visible.length === 0 ? <EmptyState text={strings.library.emptyFilter} /> : null}
        {visible.map((log) => {
          const work = works.get(log.workId);
          return work ? (
            <ReadingCard
              key={log.id}
              log={log}
              work={work}
              owned={ownsWork(data, viewerId, work.id)}
              wanted={wantsWork(data, viewerId, work.id)}
            />
          ) : null;
        })}
      </View>
    </>
  );
}

function Collection({ format, onFormatChange }: ViewProps) {
  const { data, viewerId } = useDemoSession();
  const [filter, setFilter] = useState<CollectionFilter>('all');
  const works = byId(data.works);
  const editions = byId(data.editions);
  const copies = copiesOf(data, viewerId);
  const physical = filterCopies(data, copies, 'physical', format);
  const digital = filterCopies(data, copies, 'digital', format);
  const wanted = filterWishlist(wishlistOf(data, viewerId), data.works, format);
  const owned = physical.length + digital.length;
  const options: readonly { value: CollectionFilter; label: string; count: number }[] = [
    { value: 'all', label: strings.common.all, count: owned },
    { value: 'physical', label: strings.library.physical, count: physical.length },
    { value: 'digital', label: strings.library.digital, count: digital.length },
    { value: 'wanted', label: strings.library.wanted, count: wanted.length },
  ];
  const visible = filter === 'wanted' ? [] : filterCopies(data, copies, filter, format);

  return (
    <>
      <View style={styles.counters}>
        <StatCounter value={owned} label={strings.library.copies} />
        <StatCounter value={physical.length} label={strings.library.physical} />
        <StatCounter value={digital.length} label={strings.library.digital} />
        <StatCounter value={wanted.length} label={strings.library.wanted} />
      </View>
      <FilterChips options={options} value={filter} onChange={setFilter} />
      <FilterChips options={FORMAT_OPTIONS} value={format} onChange={onFormatChange} />
      {filter === 'wanted' ? <AppText variant="muted">{strings.library.wantedHint}</AppText> : null}
      <View style={styles.cards}>
        {filter === 'wanted'
          ? wanted.map((entry) => {
              const work = works.get(entry.workId);
              return work ? (
                <WishCard
                  key={entry.id}
                  entry={entry}
                  work={work}
                  edition={entry.editionId ? (editions.get(entry.editionId) ?? null) : null}
                />
              ) : null;
            })
          : visible.map((copy) => {
              const edition = editions.get(copy.editionId);
              const work = worksOfCopy(data, copy)[0];
              return edition && work ? (
                <CopyCard
                  key={copy.id}
                  copy={copy}
                  edition={edition}
                  work={work}
                  readingStatus={readingOf(data, viewerId, work.id)?.status ?? null}
                />
              ) : null;
            })}
        {(filter === 'wanted' ? wanted.length : visible.length) === 0 ? (
          <EmptyState text={strings.library.emptyFilter} />
        ) : null}
      </View>
    </>
  );
}

export default function LibraryScreen() {
  const [view, setView] = useState<LibraryView>('readings');
  const [format, setFormat] = useState<FormatFilter>('all');

  return (
    <Screen
      title={strings.library.title}
      intro={view === 'readings' ? strings.library.readingsHint : strings.library.collectionHint}>
      <SegmentedControl options={VIEWS} value={view} onChange={setView} />
      {view === 'readings' ? (
        <Readings format={format} onFormatChange={setFormat} />
      ) : (
        <Collection format={format} onFormatChange={setFormat} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  counters: { flexDirection: 'row', gap: spacing.sm },
  cards: { gap: spacing.md },
});
