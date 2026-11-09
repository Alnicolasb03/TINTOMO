import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CoverArt } from '@/components/cover-art';
import { PressArea } from '@/components/ui/press-area';
import { ProgressBar, Tag } from '@/components/ui/primitives';
import type { Edition, Work } from '@/domain/catalog';
import {
  progressRatio,
  type Copy,
  type ReadingLog,
  type ReadingStatus,
  type WishlistEntry,
} from '@/domain/library';
import { sectionOf } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useLayout, type TextLevel } from '@/theme/layout';
import { color, radius, space } from '@/theme/tokens';

/** Portada de las filas: más pequeña cuanto más texto, para dejar sitio a las palabras. */
const ROW_COVER: Record<TextLevel, number> = { normal: 88, large: 80, max: 64 };

const STATUS_ICON = {
  reading: 'book-outline',
  finished: 'checkmark-circle-outline',
  pending: 'time-outline',
  paused: 'pause-circle-outline',
  abandoned: 'close-circle-outline',
} as const satisfies Record<ReadingStatus, string>;

const STATUS_TINT: Record<ReadingStatus, string> = {
  reading: color.state.reading,
  finished: color.state.finished,
  pending: color.text.secondary,
  paused: color.state.paused,
  abandoned: color.state.abandoned,
};

function useOpenWork(workId: string) {
  const router = useRouter();
  return () => router.push({ pathname: '/obra/[id]', params: { id: workId } });
}

/** Fila con portada a la izquierda. La portada es decorativa: el nombre lo da la fila entera. */
function Row({ work, label, children }: { work: Work; label: string; children: ReactNode }) {
  const open = useOpenWork(work.id);
  const { textLevel } = useLayout();
  return (
    <PressArea accessibilityRole="button" accessibilityLabel={label} onPress={open} style={styles.row}>
      <CoverArt work={work} width={ROW_COVER[textLevel]} decorative />
      <View style={styles.body}>{children}</View>
    </PressArea>
  );
}

export function progressText(log: ReadingLog): string | null {
  if (!log.progress) return null;
  const { current, total, unit } = log.progress;
  if (current === 0) return unit === 'volumes' ? strings.progress.notStarted(total) : null;
  return strings.progress[unit](current, total);
}

export function StatusTag({ status }: { status: ReadingStatus }) {
  return <Tag icon={STATUS_ICON[status]} label={strings.readingStatus[status]} tint={STATUS_TINT[status]} />;
}

interface ReadingCardProps {
  log: ReadingLog;
  work: Work;
  owned: boolean;
  wanted: boolean;
}

/** Mis lecturas: estado y progreso; la propiedad solo se menciona si la hay. */
export function ReadingCard({ log, work, owned, wanted }: ReadingCardProps) {
  const ratio = progressRatio(log);
  const detail = progressText(log);
  const status = strings.readingStatus[log.status];
  const ownership = owned ? strings.library.owned : strings.library.notOwned;
  const showBar = ratio !== null && ratio > 0 && log.status !== 'finished';

  return (
    <Row work={work} label={`${work.title}. ${status}. ${ownership}`}>
      <AppText variant="cardTitle">{work.title}</AppText>
      <AppText variant="meta">
        {work.creators.join(', ')} · {strings.sectionItem[sectionOf(work) ?? 'other']}
      </AppText>
      <StatusTag status={log.status} />
      {showBar ? <ProgressBar ratio={ratio} muted={log.status !== 'reading'} /> : null}
      {detail ? <AppText variant="meta">{detail}</AppText> : null}
      {owned || wanted ? (
        <View style={styles.tags}>
          {owned ? <Tag icon="albums-outline" label={strings.library.owned} /> : null}
          {wanted ? <Tag icon="bookmark-outline" label={strings.library.wantedTag} tone="alert" /> : null}
        </View>
      ) : null}
    </Row>
  );
}

interface CopyProps {
  copy: Copy;
  edition: Edition;
  /** Obras de la edición; un recopilatorio trae varias. La primera da la portada. */
  works: readonly Work[];
  /** null cuando no hay registro; undefined cuando quien mira no debe conocerlo. */
  readingStatus: ReadingStatus | null | undefined;
}

function copyFacts({ copy, edition, works, readingStatus }: CopyProps) {
  const medium = copy.medium === 'physical' ? strings.library.physical : strings.library.digital;
  const binding = strings.binding[edition.binding];
  // El soporte digital ya lo dice la encuadernación: no repetirlo.
  const format = copy.medium === 'digital' && edition.binding === 'digital' ? medium : `${medium} · ${binding}`;
  const collected = works.length > 1 ? strings.library.includes(works.map((work) => work.title)) : null;
  const reading =
    readingStatus === undefined ? null : readingStatus === null ? strings.library.notStarted : null;
  return { medium, format, collected, reading, label: `${edition.title}. ${medium}` };
}

/** Mi colección en fila: para texto ampliado y para la colección de otra persona. */
export function CopyCard(props: CopyProps) {
  const { copy, edition, works, readingStatus } = props;
  const facts = copyFacts(props);
  const work = works[0];
  if (!work) return null;
  return (
    <Row work={work} label={facts.label}>
      <AppText variant="cardTitle">{edition.title}</AppText>
      <AppText variant="meta">
        {facts.format} · {edition.publisher} · {edition.year}
      </AppText>
      {facts.collected ? <AppText variant="meta">{facts.collected}</AppText> : null}
      {readingStatus ? <StatusTag status={readingStatus} /> : null}
      {facts.reading ? <Tag label={facts.reading} /> : null}
      {copy.note ? <AppText variant="quote">{copy.note}</AppText> : null}
    </Row>
  );
}

/** Mi colección en rejilla: la portada manda y el texto va debajo. */
export function CopyTile(props: CopyProps & { width: number }) {
  const { copy, edition, works, readingStatus, width } = props;
  const facts = copyFacts(props);
  const work = works[0];
  const open = useOpenWork(work?.id ?? '');
  if (!work) return null;
  return (
    <PressArea
      accessibilityRole="button"
      accessibilityLabel={facts.label}
      onPress={open}
      style={[styles.tile, { width }]}>
      <CoverArt work={work} width={width} decorative />
      <AppText variant="cardTitle">{edition.title}</AppText>
      <AppText variant="meta">{facts.format}</AppText>
      {facts.collected ? <AppText variant="meta">{facts.collected}</AppText> : null}
      {readingStatus ? <StatusTag status={readingStatus} /> : null}
      {facts.reading ? <Tag label={facts.reading} /> : null}
      {copy.note ? <AppText variant="quote">{copy.note}</AppText> : null}
    </PressArea>
  );
}

interface WishCardProps {
  entry: WishlistEntry;
  work: Work;
  edition: Edition | null;
  /** Estado de lectura, si existe: desear comprar no implica querer leer, ni al revés. */
  readingStatus: ReadingStatus | null;
}

export function WishCard({ entry, work, edition, readingStatus }: WishCardProps) {
  const target = entry.editionId && edition ? edition.title : strings.library.wantedAnyEdition;
  return (
    <Row work={work} label={`${work.title}. ${strings.library.wantedTag}`}>
      <AppText variant="cardTitle">{work.title}</AppText>
      <AppText variant="meta">
        {work.creators.join(', ')} · {strings.sectionItem[sectionOf(work) ?? 'other']}
      </AppText>
      <Tag icon="bookmark-outline" label={strings.library.wantedEdition(target)} tone="alert" />
      {readingStatus ? <StatusTag status={readingStatus} /> : null}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space[4],
    padding: space[2],
    backgroundColor: color.bg.surface,
    borderRadius: radius.control,
  },
  body: { flex: 1, gap: space[1], justifyContent: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[4], rowGap: space[1] },
  tile: { gap: space[1] },
});
