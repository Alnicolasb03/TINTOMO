import type { Binding, Edition, LinkedCover, Work } from '@/domain/catalog';
import type { CatalogSection } from '@/domain/taxonomy';
import type { Copy, ReadingLog, ReadingProgress, WishlistEntry } from '@/domain/library';
import type { ReadingList, Review, UserProfile } from '@/domain/social';
import type { Visibility } from '@/domain/visibility';
import type { InkName } from '@/theme/tokens';

/**
 * Filas tal como las devuelve Supabase para el esquema de supabase/migrations. Cuando exista
 * el proyecto se sustituirán por los tipos generados con `supabase gen types typescript`.
 */
/** Portada aprobada, con la obra que ilustra resuelta desde la edición. */
export interface CoverRow {
  source_url: string | null;
  width: number;
  height: number;
  alt_text: string;
  editions: {
    publications: { publication_contents: { work_id: string }[] | null } | null;
  } | null;
}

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
export function workFromRow(row: WorkRow, language = 'es', cover: LinkedCover | null = null): Work {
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
    cover,
  };
}

const UNIT: Record<NonNullable<ReadingLogRow['progress_unit']>, ReadingProgress['unit']> = {
  volume: 'volumes',
  chapter: 'chapters',
  page: 'pages',
};

export interface EditionRow {
  id: string;
  format_id: string | null;
  released_on: string | null;
  publishers: { name: string } | null;
  publications: {
    title: string | null;
    number_label: string | null;
    series: { title: string } | null;
    publication_contents: { work_id: string }[];
  } | null;
  edition_identifiers: { scheme: string; value: string }[];
}

export interface CopyRow {
  id: string;
  user_id: string;
  edition_id: string;
  medium: Copy['medium'];
  copy_notes: { note: string }[] | { note: string } | null;
}

export interface WishlistRow {
  id: string;
  user_id: string;
  work_id: string;
  edition_id: string | null;
}

/** Los cinco formatos del esquema se reducen a los tres que distingue la app. */
const BINDING: Record<string, Binding> = {
  hardcover: 'hardcover',
  paperback: 'paperback',
  paperback_flaps: 'paperback',
  staple: 'paperback',
  digital: 'digital',
};

export function editionFromRow(row: EditionRow): Edition {
  const publication = row.publications;
  const title = publication?.title ?? publication?.series?.title ?? '';
  const isbn =
    row.edition_identifiers.find((item) => item.scheme === 'isbn13')?.value ??
    row.edition_identifiers.find((item) => item.scheme === 'isbn10')?.value ??
    null;
  return {
    id: row.id,
    workIds: (publication?.publication_contents ?? []).map((item) => item.work_id),
    title,
    publisher: row.publishers?.name ?? '',
    // El año sale de la fecha de publicación; sin ella no se inventa ninguno.
    year: row.released_on ? Number(row.released_on.slice(0, 4)) : 0,
    binding: BINDING[row.format_id ?? ''] ?? 'paperback',
    isbn,
  };
}

/** supabase-js no sabe que copy_notes es uno a uno: puede llegar como objeto o como lista. */
function firstNote(notes: CopyRow['copy_notes']): string | null {
  if (!notes) return null;
  const note = Array.isArray(notes) ? notes[0] : notes;
  return note?.note ?? null;
}

export function copyFromRow(row: CopyRow): Copy {
  return {
    id: row.id,
    userId: row.user_id,
    editionId: row.edition_id,
    medium: row.medium,
    note: firstNote(row.copy_notes),
  };
}

export function wishlistEntryFromRow(row: WishlistRow): WishlistEntry {
  return { id: row.id, userId: row.user_id, workId: row.work_id, editionId: row.edition_id };
}

export function readingLogFromRow(row: ReadingLogRow): ReadingLog {
  const progress: ReadingProgress | null =
    row.progress_unit && row.progress_current !== null && row.progress_total !== null
      ? { unit: UNIT[row.progress_unit], current: row.progress_current, total: row.progress_total }
      : null;
  return { id: row.id, userId: row.user_id, workId: row.work_id, status: row.status, progress, visibility: row.visibility };
}

/**
 * Una fila de `cover_assets` por cada obra que ilustra. Solo se queda con las
 * enlazadas: una portada sin `source_url` está alojada por nosotros y no es
 * esto. RLS ya ha filtrado las que no están aprobadas.
 */
export function coversFromRows(rows: readonly CoverRow[]): Map<string, LinkedCover> {
  const covers = new Map<string, LinkedCover>();
  for (const row of rows) {
    if (!row.source_url) continue;
    const contents = row.editions?.publications?.publication_contents ?? [];
    for (const content of contents) {
      // La primera gana: un recopilatorio no pisa la portada propia de otra obra.
      if (!covers.has(content.work_id)) {
        covers.set(content.work_id, {
          url: row.source_url,
          width: row.width,
          height: row.height,
          alt: row.alt_text,
        });
      }
    }
  }
  return covers;
}

export interface SectionRow {
  id: string;
  sort: number;
  catalog_section_labels: { language_code: string; label: string }[];
  catalog_section_terms: { taxonomy_terms: { slug: string } | null }[];
}

/**
 * Filas de `catalog_sections` → secciones de la interfaz. Sin etiqueta en el
 * idioma pedido se usa el identificador, que es feo pero honesto: mejor eso que
 * esconder una sección porque falta una traducción.
 */
export function sectionsFromRows(rows: readonly SectionRow[], language = 'es'): CatalogSection[] {
  return rows.map((row) => ({
    id: row.id,
    label: row.catalog_section_labels.find((item) => item.language_code === language)?.label ?? row.id,
    traditions: row.catalog_section_terms.flatMap((item) =>
      item.taxonomy_terms ? [item.taxonomy_terms.slug] : [],
    ),
  }));
}

/** Fila de `profiles` con las columnas que la app muestra o cambia. */
export interface ProfileRow {
  id: string;
  handle: string;
  display_name: string;
  bio: string;
  ink: string;
  show_header: boolean;
  favorites_visibility: string;
  collection_visibility: string;
  is_public: boolean;
}

const PROFILE_INKS: readonly InkName[] = ['cyan', 'magenta', 'yellow'];
const VISIBILITIES: readonly Visibility[] = ['public', 'followers', 'private'];

/**
 * Fila de `profiles` → perfil de la interfaz. Las favoritas llegan aparte, de
 * `favorite_works`, porque son otra tabla con su propia visibilidad.
 *
 * Ante un valor que no se reconoce se elige lo más discreto: tinta por omisión y
 * visibilidad privada. Un perfil nunca se enseña de más por un dato raro.
 */
export function profileFromRow(row: ProfileRow, favoriteWorkIds: readonly string[] = []): UserProfile {
  const visibility = (value: string): Visibility =>
    VISIBILITIES.includes(value as Visibility) ? (value as Visibility) : 'private';
  return {
    id: row.id,
    handle: row.handle,
    displayName: row.display_name,
    bio: row.bio,
    ink: PROFILE_INKS.includes(row.ink as InkName) ? (row.ink as InkName) : 'cyan',
    showHeader: row.show_header,
    favoriteWorkIds,
    collectionVisibility: visibility(row.collection_visibility),
    favoritesVisibility: visibility(row.favorites_visibility),
    isPublic: row.is_public,
  };
}

/** Fila de `reviews` con su autoría, tal como la devuelve el select de abajo. */
export interface ReviewRow {
  id: string;
  author_id: string;
  work_id: string;
  rating: number | string | null;
  body: string | null;
  has_spoilers: boolean;
  visibility: string;
  created_at: string;
}

/**
 * Fila de `reviews` → reseña de la interfaz.
 *
 * `numeric` llega como cadena en PostgREST, así que la puntuación se convierte aquí y no
 * en la pantalla. Una reseña sin texto es válida: el esquema solo exige puntuación o
 * texto, y una puntuación a secas es una opinión legítima.
 */
export function reviewFromRow(row: ReviewRow): Review {
  const visibility = VISIBILITIES.includes(row.visibility as Visibility)
    ? (row.visibility as Visibility)
    : 'private';
  return {
    id: row.id,
    authorId: row.author_id,
    workId: row.work_id,
    rating: row.rating === null ? null : Number(row.rating),
    body: row.body ?? '',
    hasSpoilers: row.has_spoilers,
    visibility,
    createdOn: row.created_at.slice(0, 10),
  };
}

/** Fila de `lists`, con sus obras cuando se piden. */
export interface ListRow {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  visibility: string;
  created_at: string;
  list_items?: { work_id: string; position: number }[];
}

/**
 * Fila de `lists` → lista de lectura. Las obras vienen ordenadas por posición; si la
 * consulta no las pidió, la lista llega vacía y quien la use lo sabe por el contexto.
 */
export function listFromRow(row: ListRow): ReadingList {
  const items = [...(row.list_items ?? [])].sort((a, b) => a.position - b.position);
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    description: row.description,
    workIds: items.map((item) => item.work_id),
    visibility: VISIBILITIES.includes(row.visibility as Visibility) ? (row.visibility as Visibility) : 'private',
    createdOn: row.created_at.slice(0, 10),
  };
}

