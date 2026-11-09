import type { Edition, Work } from '@/domain/catalog';
import { byId } from '@/domain/catalog';
import { sectionOf, type SectionKey } from '@/domain/taxonomy';
import type { Visibility } from '@/domain/visibility';

/**
 * Tres registros independientes de un mismo usuario:
 * - ReadingLog: qué pasa con la lectura de una obra.
 * - Copy: un ejemplar que posee, siempre de una edición concreta.
 * - WishlistEntry: algo que quiere adquirir. No implica que quiera leerlo ni que lo tenga.
 * "Pendiente de leer" es un estado de lectura; "deseado" es un deseo de compra.
 */
export type ReadingStatus = 'finished' | 'reading' | 'pending' | 'paused' | 'abandoned';

export const READING_STATUSES: readonly ReadingStatus[] = [
  'reading',
  'finished',
  'pending',
  'paused',
  'abandoned',
];

export interface ReadingProgress {
  current: number;
  total: number;
  /** Tomos para series, capítulos para lectura por entregas, páginas para obras únicas. */
  unit: 'volumes' | 'chapters' | 'pages';
}

export interface ReadingLog {
  id: string;
  userId: string;
  workId: string;
  status: ReadingStatus;
  progress: ReadingProgress | null;
  /** Privado por defecto: un registro de lectura no es una publicación. */
  visibility: Visibility;
}

export type CopyMedium = 'physical' | 'digital';

export interface Copy {
  id: string;
  userId: string;
  editionId: string;
  medium: CopyMedium;
  note: string | null;
}

export interface WishlistEntry {
  id: string;
  userId: string;
  workId: string;
  /** null si quiere la obra en cualquier edición. */
  editionId: string | null;
}

export type StatusFilter = ReadingStatus | 'all';
/** Filtro por sección del catálogo (Cómics, Manga). */
export type SectionFilter = SectionKey | 'all';
export type CollectionFilter = 'all' | CopyMedium | 'wanted';

export interface LibrarySource {
  works: readonly Work[];
  editions: readonly Edition[];
  readingLogs: readonly ReadingLog[];
  copies: readonly Copy[];
  wishlist: readonly WishlistEntry[];
}

export function readingLogsOf(source: LibrarySource, userId: string): ReadingLog[] {
  return source.readingLogs.filter((log) => log.userId === userId);
}

export function copiesOf(source: LibrarySource, userId: string): Copy[] {
  return source.copies.filter((copy) => copy.userId === userId);
}

export function wishlistOf(source: LibrarySource, userId: string): WishlistEntry[] {
  return source.wishlist.filter((entry) => entry.userId === userId);
}

function inSection(work: Work | undefined, section: SectionKey): boolean {
  return work !== undefined && sectionOf(work) === section;
}

export function filterReadings(
  logs: readonly ReadingLog[],
  works: readonly Work[],
  status: StatusFilter,
  section: SectionFilter,
): ReadingLog[] {
  const index = byId(works);
  return logs.filter(
    (log) =>
      (status === 'all' || log.status === status) &&
      (section === 'all' || inSection(index.get(log.workId), section)),
  );
}

export function countByStatus(logs: readonly ReadingLog[]): Record<StatusFilter, number> {
  const counts: Record<StatusFilter, number> = {
    all: logs.length,
    finished: 0,
    reading: 0,
    pending: 0,
    paused: 0,
    abandoned: 0,
  };
  for (const log of logs) counts[log.status] += 1;
  return counts;
}

/** Obras de un ejemplar. Un recopilatorio devuelve varias. */
export function worksOfCopy(source: LibrarySource, copy: Copy): Work[] {
  const works = byId(source.works);
  const edition = source.editions.find((item) => item.id === copy.editionId);
  return (edition?.workIds ?? []).flatMap((id) => {
    const work = works.get(id);
    return work ? [work] : [];
  });
}

export function filterCopies(
  source: LibrarySource,
  copies: readonly Copy[],
  medium: CopyMedium | 'all',
  section: SectionFilter,
): Copy[] {
  return copies.filter(
    (copy) =>
      (medium === 'all' || copy.medium === medium) &&
      (section === 'all' || worksOfCopy(source, copy).some((work) => inSection(work, section))),
  );
}

export function filterWishlist(
  entries: readonly WishlistEntry[],
  works: readonly Work[],
  section: SectionFilter,
): WishlistEntry[] {
  const index = byId(works);
  return entries.filter((entry) => section === 'all' || inSection(index.get(entry.workId), section));
}

export function ownsWork(source: LibrarySource, userId: string, workId: string): boolean {
  return copiesOf(source, userId).some((copy) =>
    worksOfCopy(source, copy).some((work) => work.id === workId),
  );
}

export function wantsWork(source: LibrarySource, userId: string, workId: string): boolean {
  return wishlistOf(source, userId).some((entry) => entry.workId === workId);
}

export function readingOf(source: LibrarySource, userId: string, workId: string): ReadingLog | null {
  return source.readingLogs.find((log) => log.userId === userId && log.workId === workId) ?? null;
}

/** Fracción de 0 a 1; null si no hay progreso que mostrar. */
export function progressRatio(log: ReadingLog): number | null {
  if (log.status === 'finished') return 1;
  if (!log.progress || log.progress.total <= 0) return null;
  return Math.min(1, log.progress.current / log.progress.total);
}
