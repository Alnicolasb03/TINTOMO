import { Fragment, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountCollection, AccountWishlist } from '@/components/library/account-collection';
import { AccountReadings } from '@/components/library/account-readings';
import { NChips, NDivider, NTabs } from '@/components/nocturne/n-controls';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { NCopyRow, NCopyTile, NReadingRow, NWishRow } from '@/components/nocturne/n-works';
import { byId } from '@/domain/catalog';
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
  type SectionFilter,
  type StatusFilter,
} from '@/domain/library';
import { SECTIONS } from '@/domain/taxonomy';
import { isSupabaseConfigured } from '@/data/supabase/client';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { columnWidth, useLayout } from '@/theme/layout';
import { gutterFor } from '@/theme/nocturne';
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

const SECTION_OPTIONS: readonly { value: SectionFilter; label: string }[] = [
  { value: 'all', label: strings.common.allSections },
  ...SECTIONS.map((value) => ({ value, label: strings.section[value] })),
];

/** En Mis lecturas, lo que se está leyendo va primero. */
const STATUS_ORDER = new Map(READING_STATUSES.map((status, index) => [status, index]));

interface FilterProps {
  format: SectionFilter;
  onFormatChange: (format: SectionFilter) => void;
}

/** Elementos separados por un filete fino, sin una caja por obra. */
function Rows({ children }: { children: ReactNode[] }) {
  const items = children.filter(Boolean);
  return (
    <View>
      {items.map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? <NDivider /> : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

function Empty() {
  return <NText variant="meta">{strings.library.emptyFilter}</NText>;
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
        <NChips options={options} value={status} onChange={onStatusChange} />
        <NChips options={SECTION_OPTIONS} value={format} onChange={onFormatChange} layout="wrap" />
      </View>
      {visible.length === 0 ? <Empty /> : null}
      <Rows>
        {visible.map((log) => {
          const work = works.get(log.workId);
          return work ? (
            <NReadingRow
              key={log.id}
              log={log}
              work={work}
              owned={ownsWork(data, viewerId, work.id)}
              wanted={wantsWork(data, viewerId, work.id)}
            />
          ) : null;
        })}
      </Rows>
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
  // Rejilla de portadas con texto normal; con texto ampliado, filas, para no partir palabras.
  const grid = textLevel === 'normal';
  const gutter = gutterFor(width);
  const tileWidth = columnWidth(width + space[4] * 2 - gutter * 2, 2, space[4]);

  const items = filterCopies(data, copies, medium, format).flatMap((copy) => {
    const edition = editions.get(copy.editionId);
    const works = worksOfCopy(data, copy);
    const first = works[0];
    if (!edition || !first) return [];
    return [{ copy, edition, works, readingStatus: readingOf(data, viewerId, first.id)?.status ?? null }];
  });

  return (
    <>
      <View style={styles.filters}>
        <NChips options={options} value={medium} onChange={onMediumChange} layout="wrap" />
        <NChips options={SECTION_OPTIONS} value={format} onChange={onFormatChange} layout="wrap" />
      </View>
      {items.length === 0 ? <Empty /> : null}
      {grid ? (
        <View style={styles.grid}>
          {items.map((item) => (
            <NCopyTile key={item.copy.id} {...item} width={tileWidth} />
          ))}
        </View>
      ) : (
        <Rows>{items.map((item) => <NCopyRow key={item.copy.id} {...item} />)}</Rows>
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
      <NChips options={SECTION_OPTIONS} value={format} onChange={onFormatChange} layout="wrap" />
      {visible.length === 0 ? <Empty /> : null}
      <Rows>
        {visible.map((entry) => {
          const work = works.get(entry.workId);
          return work ? (
            <NWishRow
              key={entry.id}
              entry={entry}
              work={work}
              edition={entry.editionId ? (editions.get(entry.editionId) ?? null) : null}
              readingStatus={readingOf(data, viewerId, work.id)?.status ?? null}
            />
          ) : null;
        })}
      </Rows>
    </>
  );
}

/** Biblioteca · piloto «Biblioteca nocturna». Mismos datos, filtros y estado que antes. */
export default function LibraryScreen() {
  const { textLevel } = useLayout();
  // Todo el estado vive aquí: cambiar de vista, abrir una ficha o cambiar de pestaña no lo pierde.
  const [view, setView] = useState<LibraryView>('readings');
  const [format, setFormat] = useState<SectionFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [medium, setMedium] = useState<CopyMedium | 'all'>('all');
  // Con texto ampliado, la explicación va al final: así las obras aparecen antes.
  const hintFirst = textLevel === 'normal';

  // Con Supabase configurado, el catálogo es real y Mis lecturas son de la
  // cuenta: la etiqueta general de demostración sería falsa. Las vistas que
  // siguen con datos ficticios lo dicen con su propio aviso.
  return (
    <NScreen title={strings.library.title} demo={!isSupabaseConfigured}>
      <View style={styles.head}>
        <NTabs options={VIEWS} value={view} onChange={setView} layout={textLevel === 'normal' ? 'fill' : 'wrap'} />
        {hintFirst ? <NText variant="meta">{HINTS[view]}</NText> : null}
      </View>
      <View style={styles.body}>
        {/* Con Supabase, las tres vistas son de la cuenta: lecturas, ejemplares y deseados. */}
        {view === 'readings' ? (
          isSupabaseConfigured ? (
            <AccountReadings format={format} onFormatChange={setFormat} status={status} onStatusChange={setStatus} />
          ) : (
            <Readings format={format} onFormatChange={setFormat} status={status} onStatusChange={setStatus} />
          )
        ) : view === 'collection' ? (
          isSupabaseConfigured ? (
            <AccountCollection format={format} onFormatChange={setFormat} medium={medium} onMediumChange={setMedium} />
          ) : (
            <Collection format={format} onFormatChange={setFormat} medium={medium} onMediumChange={setMedium} />
          )
        ) : isSupabaseConfigured ? (
          <AccountWishlist format={format} onFormatChange={setFormat} />
        ) : (
          <Wishlist format={format} onFormatChange={setFormat} />
        )}
      </View>
      {hintFirst ? null : <NText variant="meta">{HINTS[view]}</NText>}
    </NScreen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[2], marginTop: -space[2] },
  body: { gap: space[3] },
  filters: { gap: space[2] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[4], rowGap: space[6] },
});
