import type { Work } from '@/domain/catalog';
import type { ReadingLog, ReadingProgress } from '@/domain/library';
import type { Visibility } from '@/domain/visibility';
import type { InkName } from '@/theme/tokens';

/**
 * Filas tal como las devuelve Supabase para el esquema de supabase/migrations. Cuando exista
 * el proyecto se sustituirán por los tipos generados con `supabase gen types typescript`.
 */
export interface WorkRow {
  id: string;
  canonical_title: string;
  work_titles: { title: string; language_code: string; is_primary: boolean }[];
  credits: { role_id: string; position: number; people: { display_name: string } | null }[];
  work_terms: { taxonomy_terms: { scheme_id: string; slug: string } | null }[];
}

export interface ReadingLogRow {
  id: string;
  user_id: string;
  work_id: string;
  status: ReadingLog['status'];
  progress_unit: 'volume' | 'chapter' | 'page' | null;
  progress_current: number | null;
  progress_total: number | null;
  visibility: Visibility;
}

const INKS: readonly InkName[] = ['cyan', 'magenta', 'yellow'];

/** Tinta estable a partir del id: la portada de respaldo no cambia entre sesiones. */
function inkFor(id: string): InkName {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return INKS[hash % INKS.length] ?? 'cyan';
}

const AUTHOR_ROLES = new Set(['creator', 'writer', 'artist', 'original_story']);

/** Fila de obra con sus títulos, créditos y términos → obra de la app, en el idioma pedido. */
export function workFromRow(row: WorkRow, language = 'es'): Work {
  const title =
    row.work_titles.find((item) => item.language_code === language && item.is_primary)?.title ??
    row.work_titles.find((item) => item.is_primary)?.title ??
    row.canonical_title;
  const creators = [...row.credits]
    .filter((credit) => AUTHOR_ROLES.has(credit.role_id) && credit.people)
    .sort((a, b) => a.position - b.position)
    .map((credit) => credit.people!.display_name)
    .filter((name, index, all) => all.indexOf(name) === index);
  const terms = row.work_terms.flatMap((item) => (item.taxonomy_terms ? [item.taxonomy_terms] : []));
  return {
    id: row.id,
    title,
    creators,
    tradition: terms.find((term) => term.scheme_id === 'tradition')?.slug ?? 'comic_other',
    workFormats: terms.filter((term) => term.scheme_id === 'work_format').map((term) => term.slug),
    ink: inkFor(row.id),
    // El número de tomos sale de las publicaciones de la serie; lo calculará el repositorio.
    volumes: null,
  };
}

const UNIT: Record<NonNullable<ReadingLogRow['progress_unit']>, ReadingProgress['unit']> = {
  volume: 'volumes',
  chapter: 'chapters',
  page: 'pages',
};

export function readingLogFromRow(row: ReadingLogRow): ReadingLog {
  const progress: ReadingProgress | null =
    row.progress_unit && row.progress_current !== null && row.progress_total !== null
      ? { unit: UNIT[row.progress_unit], current: row.progress_current, total: row.progress_total }
      : null;
  return { id: row.id, userId: row.user_id, workId: row.work_id, status: row.status, progress, visibility: row.visibility };
}
