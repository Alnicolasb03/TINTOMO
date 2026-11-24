import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CoverArt } from '@/components/cover-art';
import { progressText } from '@/components/library/library-cards';
import { NLabel, NProgress } from '@/components/nocturne/n-controls';
import { NPress } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import type { Edition, Work } from '@/domain/catalog';
import { progressRatio, type Copy, type ReadingLog, type ReadingStatus, type WishlistEntry } from '@/domain/library';
import type { ReadingList } from '@/domain/social';
import { sectionOf } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useLayout, type TextLevel } from '@/theme/layout';
import { nocturne } from '@/theme/nocturne';
import { space, TOUCH_TARGET } from '@/theme/tokens';

/** Portada de las filas: cede ancho a las palabras cuando el texto crece. */
const ROW_COVER: Record<TextLevel, number> = { normal: 72, large: 64, max: 56 };

const STATUS: Record<ReadingStatus, { icon: React.ComponentProps<typeof NLabel>['icon']; tint: string }> = {
  reading: { icon: 'book-outline', tint: nocturne.accent.primary },
  finished: { icon: 'checkmark-circle-outline', tint: nocturne.status.success },
  pending: { icon: 'time-outline', tint: nocturne.text.secondary },
  paused: { icon: 'pause-circle-outline', tint: nocturne.text.secondary },
  abandoned: { icon: 'close-circle-outline', tint: nocturne.text.secondary },
};

const byline = (work: Work) =>
  [work.creators.join(', '), strings.sectionItem[sectionOf(work) ?? 'other']].filter(Boolean).join(' · ');

function useOpen(workId: string) {
  const router = useRouter();
  return () => router.push({ pathname: '/obra/[id]', params: { id: workId } });
}

/** Fila con portada a la izquierda y separador debajo, sin caja. La portada es decorativa. */
function Row({ work, label, children, onPress }: { work: Work; label: string; children: ReactNode; onPress?: () => void }) {
  const open = useOpen(work.id);
  const { textLevel } = useLayout();
  return (
    <NPress accessibilityRole="button" accessibilityLabel={label} onPress={onPress ?? open} style={styles.row}>
      <CoverArt work={work} width={ROW_COVER[textLevel]} decorative />
      <View style={styles.rowText}>{children}</View>
    </NPress>
  );
}

export function NStatus({ status }: { status: ReadingStatus }) {
  return <NLabel icon={STATUS[status].icon} tint={STATUS[status].tint}>{strings.readingStatus[status]}</NLabel>;
}

function Progress({ log }: { log: ReadingLog }) {
  const ratio = progressRatio(log);
  const detail = progressText(log);
  const showBar = ratio !== null && ratio > 0 && log.status !== 'finished';
  if (!showBar && !detail) return null;
  return (
    <View style={styles.progress}>
      {showBar ? <NProgress ratio={ratio} /> : null}
      {detail ? <NText variant="meta">{detail}</NText> : null}
    </View>
  );
}

/** Inicio · Continúa leyendo. */
export function NContinueRow({ log, work }: { log: ReadingLog; work: Work }) {
  const detail = progressText(log);
  return (
    <Row work={work} label={[work.title, byline(work), detail].filter(Boolean).join('. ')}>
      <NText variant="workTitle">{work.title}</NText>
      <NText variant="meta">{byline(work)}</NText>
      <Progress log={log} />
    </Row>
  );
}

/** Biblioteca · Mis lecturas: estado con icono, progreso y, si la hay, la propiedad. */
/**
 * `owned` y `wanted` en null cuando no se conocen (la colección de la cuenta aún no está conectada):
 * entonces la fila no afirma nada sobre la propiedad. `onPress` sustituye a abrir la ficha.
 */
export function NReadingRow({ log, work, owned, wanted, onPress }: {
  log: ReadingLog;
  work: Work;
  owned: boolean | null;
  wanted: boolean | null;
  onPress?: () => void;
}) {
  const status = strings.readingStatus[log.status];
  const ownership = owned === null ? null : owned ? strings.library.owned : strings.library.notOwned;
  return (
    <Row work={work} onPress={onPress} label={[work.title, status, ownership].filter(Boolean).join('. ')}>
      <NText variant="workTitle">{work.title}</NText>
      <NText variant="meta">{byline(work)}</NText>
      <NStatus status={log.status} />
      <Progress log={log} />
      {owned || wanted ? (
        <View style={styles.extras}>
          {owned ? <NLabel icon="albums-outline">{strings.library.owned}</NLabel> : null}
          {wanted ? <NLabel icon="bookmark-outline" tint={nocturne.accent.warm}>{strings.library.wantedTag}</NLabel> : null}
        </View>
      ) : null}
    </Row>
  );
}

interface CopyProps {
  copy: Copy;
  edition: Edition;
  works: readonly Work[];
  readingStatus: ReadingStatus | null | undefined;
}

function copyFacts({ copy, edition, works }: CopyProps) {
  const medium = copy.medium === 'physical' ? strings.library.physical : strings.library.digital;
  const binding = strings.binding[edition.binding];
  const format = copy.medium === 'digital' && edition.binding === 'digital' ? medium : `${medium} · ${binding}`;
  const collected = works.length > 1 ? strings.library.includes(works.map((work) => work.title)) : null;
  return { format, collected, label: `${edition.title}. ${medium}` };
}

/** Biblioteca · Mi colección en rejilla: la portada manda; el título es el de la edición. */
export function NCopyTile(props: CopyProps & { width: number }) {
  const { copy, edition, works, readingStatus, width } = props;
  const facts = copyFacts(props);
  const work = works[0];
  const open = useOpen(work?.id ?? '');
  if (!work) return null;
  return (
    <NPress accessibilityRole="button" accessibilityLabel={facts.label} onPress={open} style={[styles.tile, { width }]}>
      <CoverArt work={work} width={width} decorative />
      <NText variant="workTitle">{edition.title}</NText>
      <NText variant="meta">{facts.format}</NText>
      {facts.collected ? <NText variant="meta">{facts.collected}</NText> : null}
      {readingStatus ? <NStatus status={readingStatus} /> : null}
      {readingStatus === null ? <NText variant="meta">{strings.library.notStarted}</NText> : null}
      {copy.note ? <NText variant="quote">{copy.note}</NText> : null}
    </NPress>
  );
}

/** Mi colección en filas, para texto ampliado. */
export function NCopyRow(props: CopyProps & { onPress?: () => void }) {
  const { copy, edition, works, readingStatus, onPress } = props;
  const facts = copyFacts(props);
  const work = works[0];
  if (!work) return null;
  return (
    <Row work={work} onPress={onPress} label={facts.label}>
      <NText variant="workTitle">{edition.title}</NText>
      <NText variant="meta">{facts.format}</NText>
      {facts.collected ? <NText variant="meta">{facts.collected}</NText> : null}
      {readingStatus ? <NStatus status={readingStatus} /> : null}
      {readingStatus === null ? <NText variant="meta">{strings.library.notStarted}</NText> : null}
      {copy.note ? <NText variant="quote">{copy.note}</NText> : null}
    </Row>
  );
}

/** Biblioteca · Deseados: el objetivo de adquisición manda; el estado de lectura, si existe, va aparte. */
export function NWishRow({ entry, work, edition, readingStatus, onPress }: {
  entry: WishlistEntry;
  work: Work;
  edition: Edition | null;
  readingStatus: ReadingStatus | null;
  onPress?: () => void;
}) {
  const target = entry.editionId && edition ? edition.title : strings.library.wantedAnyEdition;
  return (
    <Row work={work} onPress={onPress} label={`${work.title}. ${strings.library.wantedTag}`}>
      <NText variant="workTitle">{work.title}</NText>
      <NText variant="meta">{byline(work)}</NText>
      <NLabel icon="bookmark-outline" tint={nocturne.accent.warm}>{strings.library.wantedEdition(target)}</NLabel>
      {readingStatus ? <NStatus status={readingStatus} /> : null}
    </Row>
  );
}

/** Portada con su título debajo, para estantes. */
export function NWorkTile({ work, width }: { work: Work; width: number }) {
  const open = useOpen(work.id);
  const creators = work.creators.join(', ');
  return (
    <NPress accessibilityRole="button" accessibilityLabel={`${work.title}. ${creators}`} onPress={open} style={[styles.tile, { width }]}>
      <CoverArt work={work} width={width} decorative />
      <NText variant="tileTitle">{work.title}</NText>
      <NText variant="meta">{creators}</NText>
    </NPress>
  );
}

/**
 * Selección editorial fija. Lo dice en pantalla: no es una recomendación personalizada.
 * Filete cálido a la izquierda en vez de una caja.
 */
export function NEditorial({ list, works, coverWidth }: { list: ReadingList; works: readonly Work[]; coverWidth: number }) {
  const router = useRouter();
  return (
    <NPress
      accessibilityRole="button"
      accessibilityLabel={`${strings.home.editorialKicker}. ${list.title}. ${list.description}`}
      onPress={() => router.push({ pathname: '/lista/[id]', params: { id: list.id } })}
      style={styles.editorial}>
      <NText variant="label" style={styles.kicker}>
        {strings.home.editorialKicker}
      </NText>
      <NText variant="sectionTitle">{list.title}</NText>
      <NText variant="quote">{list.description}</NText>
      <View style={styles.covers}>
        {works.slice(0, 3).map((work) => (
          <CoverArt key={work.id} work={work} width={coverWidth} decorative />
        ))}
      </View>
      <NText variant="meta">{strings.home.editorialNote}</NText>
    </NPress>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[3], paddingVertical: space[3], minHeight: TOUCH_TARGET },
  rowText: { flex: 1, gap: space[1], justifyContent: 'center' },
  progress: { gap: space[1], paddingTop: space[1] },
  extras: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[3], rowGap: space[1] },
  tile: { gap: space[1] },
  editorial: {
    gap: space[2],
    paddingLeft: space[3],
    borderLeftWidth: 2,
    borderLeftColor: nocturne.accent.warm,
  },
  kicker: { color: nocturne.accent.warm },
  covers: { flexDirection: 'row', gap: space[2], paddingTop: space[1] },
});
