import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CopyCard, CopyTile, ReadingCard, WishCard } from '@/components/library/library-cards';
import { Screen } from '@/components/screen';
import { FilterChips } from '@/components/ui/filter-chips';
import { EmptyState } from '@/components/ui/primitives';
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
  type CopyMedium,
  type FormatFilter,
  type StatusFilter,
} from '@/domain/library';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { columnWidth, useLayout } from '@/theme/layout';
import { space } from '@/theme/tokens';

/** Tres registros distintos: lo que lees, lo que posees y lo que quieres adquirir. */
type LibraryView = 'readings' | 'collection' | 'wishlist';

const VIEWS: readonly { value: LibraryView; label: string }[] = [
  { value: 'readings', label: strings.library.readings },
  { value: 'collection', label: strings.library.collection },
  { value: 'wishlist', label: strings.library.wishlist },
];

const HINTS: Record<LibraryView, string> = {
  readings: strings.library.readingsHint,
  collection: strings.library.collectionHint,
  wishlist: strings.library.wishlistHint,
};

const FORMATS: readonly FormatKey[] = ['manga', 'us', 'eu', 'graphicNovel'];
const FORMAT_OPTIONS: readonly { value: FormatFilter; label: string }[] = [
  { value: 'all', label: strings.common.allFormats },
  ...FORMATS.map((value) => ({ value, label: strings.format[value] })),
];

/** En Mis lecturas, lo que se está leyendo va primero. */
const STATUS_ORDER = new Map(READING_STATUSES.map((status, index) => [status, index]));

interface FilterProps {
  format: FormatFilter;
  onFormatChange: (format: FormatFilter) => void;
}

function Readings({ format, onFormatChange, status, onStatusChange }: FilterProps & {
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}) {
  const { data, viewerId } = useDemoSession();
  const works = byId(data.works);
  const logs = readingLogsOf(data, viewerId);
  const counts = countByStatus(filterReadings(logs, data.works, 'all', format));
  const visible = filterReadings(logs, data.works, status, format).sort(
    (a, b) => (STATUS_ORDER.get(a.status) ?? 0) - (STATUS_ORDER.get(b.status) ?? 0),
  );
  const options: readonly { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: strings.readingStatus.all, count: counts.all },
    ...READING_STATUSES.map((value) => ({ value, label: strings.readingStatus[value], count: counts[value] })),
  ];

  return (
    <>
      <View style={styles.filters}>
        <FilterChips options={options} value={status} onChange={onStatusChange} />
        <FilterChips options={FORMAT_OPTIONS} value={format} onChange={onFormatChange} />
      </View>
      <View style={styles.list}>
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

function Collection({ format, onFormatChange, medium, onMediumChange }: FilterProps & {
  medium: CopyMedium | 'all';
  onMediumChange: (medium: CopyMedium | 'all') => void;
}) {
  const { data, viewerId } = useDemoSession();
  const { width, textLevel } = useLayout();
  const editions = byId(data.editions);
  const copies = copiesOf(data, viewerId);
  const physical = filterCopies(data, copies, 'physical', format).length;
  const digital = filterCopies(data, copies, 'digital', format).length;
  const options: readonly { value: CopyMedium | 'all'; label: string; count: number }[] = [
    { value: 'all', label: strings.common.all, count: physical + digital },
    { value: 'physical', label: strings.library.physical, count: physical },
    { value: 'digital', label: strings.library.digital, count: digital },
  ];
  const visible = filterCopies(data, copies, medium, format);
  // Rejilla de portadas con texto normal; con texto ampliado, filas, para que ninguna palabra se parta.
  const grid = textLevel === 'normal';
  const tileWidth = columnWidth(width, 2, space[4]);

  const items = visible.flatMap((copy) => {
    const edition = editions.get(copy.editionId);
    const works = worksOfCopy(data, copy);
    const first = works[0];
    if (!edition || !first) return [];
    const readingStatus = readingOf(data, viewerId, first.id)?.status ?? null;
    return [{ copy, edition, works, readingStatus }];
  });

  return (
    <>
      <View style={styles.filters}>
        <FilterChips options={options} value={medium} onChange={onMediumChange} />
        <FilterChips options={FORMAT_OPTIONS} value={format} onChange={onFormatChange} />
      </View>
      {items.length === 0 ? <EmptyState text={strings.library.emptyFilter} /> : null}
      {grid ? (
        <View style={styles.grid}>
          {items.map((item) => (
            <CopyTile key={item.copy.id} {...item} width={tileWidth} />
          ))}
        </View>
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <CopyCard key={item.copy.id} {...item} />
          ))}
        </View>
      )}
    </>
  );
}

function Wishlist({ format, onFormatChange }: FilterProps) {
  const { data, viewerId } = useDemoSession();
  const works = byId(data.works);
  const editions = byId(data.editions);
  const visible = filterWishlist(wishlistOf(data, viewerId), data.works, format);

  return (
    <>
      <FilterChips options={FORMAT_OPTIONS} value={format} onChange={onFormatChange} />
      <View style={styles.list}>
        {visible.length === 0 ? <EmptyState text={strings.library.emptyFilter} /> : null}
        {visible.map((entry) => {
          const work = works.get(entry.workId);
          return work ? (
            <WishCard
              key={entry.id}
              entry={entry}
              work={work}
              edition={entry.editionId ? (editions.get(entry.editionId) ?? null) : null}
              readingStatus={readingOf(data, viewerId, work.id)?.status ?? null}
            />
          ) : null;
        })}
      </View>
    </>
  );
}

export default function LibraryScreen() {
  const { textLevel } = useLayout();
  // Todo el estado vive aquí: cambiar de vista, abrir una ficha o cambiar de pestaña no lo pierde.
  const [view, setView] = useState<LibraryView>('readings');
  const [format, setFormat] = useState<FormatFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [medium, setMedium] = useState<CopyMedium | 'all'>('all');
  // Con texto ampliado, la explicación va al final: así las obras aparecen antes.
  const hintFirst = textLevel === 'normal';

  return (
    <Screen title={strings.library.title} gap={space[4]}>
      <View style={styles.head}>
        <SegmentedControl
          options={VIEWS}
          value={view}
          onChange={setView}
          layout={textLevel === 'normal' ? 'fill' : 'wrap'}
        />
        {hintFirst ? <AppText variant="meta">{HINTS[view]}</AppText> : null}
      </View>
      {view === 'readings' ? (
        <Readings format={format} onFormatChange={setFormat} status={status} onStatusChange={setStatus} />
      ) : view === 'collection' ? (
        <Collection format={format} onFormatChange={setFormat} medium={medium} onMediumChange={setMedium} />
      ) : (
        <Wishlist format={format} onFormatChange={setFormat} />
      )}
      {hintFirst ? null : <AppText variant="meta">{HINTS[view]}</AppText>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[2] },
  filters: { gap: space[2] },
  list: { gap: space[2] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[4], rowGap: space[6] },
});
