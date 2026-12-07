import type { SupabaseClient } from '@supabase/supabase-js';

import type { Copy, ReadingLog, ReadingProgress, WishlistEntry } from '@/domain/library';
import { sectionOf } from '@/domain/taxonomy';
import type { LinkedCover } from '@/domain/catalog';
import type { ReadingList, Review, UserProfile } from '@/domain/social';
import {
  copyFromRow,
  coversFromRows,
  editionFromRow,
  sectionsFromRows,
  readingLogFromRow,
  wishlistEntryFromRow,
  workFromRow,
  type CopyRow,
  type CoverRow,
  type EditionRow,
  type SectionRow,
  type ReadingLogRow,
  type WishlistRow,
  type WorkRow,
  profileFromRow,
  type ProfileRow,
  listFromRow,
  type ListRow,
  reviewFromRow,
  type ReviewRow,
} from '@/data/repositories/mappers';
import type {
  CatalogRepository,
  CopyInput,
  LibraryRepository,
  ProfileInput,
  ProfileRepository,
  ProfileStats,
  ReadingLogInput,
  Author,
  ListInput,
  ReviewInput,
  ReviewWithAuthor,
  SocialRepository,
} from '@/data/repositories/types';
import { classifyError, DataError } from '@/data/supabase/errors';
import { SHOW_LINKED_COVERS } from '@/visual/covers';

/**
 * Implementación con Supabase de lo que conecta DATA-02B1: el catálogo publicado y mis lecturas.
 * Colección, deseos y lo social siguen en la demo hasta DATA-02B2.
 *
 * La seguridad la decide el servidor: RLS solo deja ver obras publicadas y solo deja leer o
 * escribir las lecturas propias. Aquí no se filtra por permisos; solo se comprueba que una
 * escritura haya afectado de verdad a una fila, porque un UPDATE que RLS filtra no da error.
 */
const WORK_SELECT =
  'id, canonical_title, work_titles(title, language_code, is_primary), credits(role_id, position, people(display_name)), work_terms(taxonomy_terms(scheme_id, slug))';

/** Columnas del perfil propio. El correo no está aquí: vive en `auth.users`, no en `profiles`. */
const PROFILE_SELECT =
  'id, handle, display_name, bio, ink, show_header, favorites_visibility, collection_visibility, is_public';

const READING_SELECT = 'id, user_id, work_id, status, progress_unit, progress_current, progress_total, visibility, read_number';

/**
 * `editions` apunta dos veces a `publishers` (editorial y sello) y `publications` dos veces a
 * `publication_contents` (contenido y publicación de origen): hay que nombrar la clave ajena o
 * PostgREST responde 300 por ambigüedad.
 */
const EDITION_SELECT =
  'id, format_id, released_on, publishers!editions_publisher_id_fkey(name), ' +
  'publications(title, number_label, series(title), publication_contents!publication_contents_publication_id_fkey(work_id)), ' +
  'edition_identifiers(scheme, value)';

/**
 * Portadas aprobadas. RLS solo devuelve las que tienen `status = 'approved'`, y
 * `source_url` no nulo deja fuera cualquier imagen alojada por nosotros.
 * Se sube desde la portada hasta la obra: cover → edición → publicación → contenido.
 */
const COVER_SELECT =
  'source_url, width, height, alt_text, ' +
  'editions(publications(publication_contents!publication_contents_publication_id_fkey(work_id)))';

/**
 * Secciones visibles con su etiqueta y sus tradiciones. Lo que ve Explorar lo
 * decide el catálogo, no el código: sacar una sección a la luz es una fila.
 */
const SECTION_SELECT =
  'id, sort, catalog_section_labels(language_code, label), catalog_section_terms(taxonomy_terms(slug))';

const COPY_SELECT = 'id, user_id, edition_id, medium, copy_notes(note)';

const REVIEW_SELECT = 'id, author_id, work_id, rating, body, has_spoilers, visibility, created_at';
/** La autoría viene en el mismo viaje: una reseña sin nombre no se puede enseñar. */
const REVIEW_WITH_AUTHOR = `${REVIEW_SELECT}, profiles!reviews_author_id_fkey(id, handle, display_name, ink)`;
const LIST_SELECT = 'id, owner_id, title, description, visibility, created_at';
const LIST_WITH_ITEMS = `${LIST_SELECT}, list_items(work_id, position)`;

const WISHLIST_SELECT = 'id, user_id, work_id, edition_id';

type ReadingRowWithNumber = ReadingLogRow & { read_number: number };

const ROW_UNIT: Record<ReadingProgress['unit'], NonNullable<ReadingLogRow['progress_unit']>> = {
  volumes: 'volume',
  chapters: 'chapter',
  pages: 'page',
};

function progressColumns(progress: ReadingProgress | null) {
  return progress
    ? { progress_unit: ROW_UNIT[progress.unit], progress_current: progress.current, progress_total: progress.total }
    : { progress_unit: null, progress_current: null, progress_total: null };
}

/**
 * Sin tipos generados del esquema, supabase-js no sabe que credits → people es de muchos a uno;
 * la forma real la fijan WorkRow y ReadingLogRow (mappers.ts), comprobada contra Supabase local.
 */
async function run<T>(query: PromiseLike<{ data: unknown; error: unknown }>): Promise<T> {
  let result: { data: unknown; error: unknown };
  try {
    result = await query;
  } catch (error) {
    throw classifyError(error);
  }
  if (result.error) throw classifyError(result.error);
  return result.data as T;
}

async function currentUserId(client: SupabaseClient): Promise<string> {
  const { data, error } = await client.auth.getSession();
  if (error) throw classifyError(error);
  const id = data.session?.user.id;
  if (!id) throw new DataError('expired', 'No hay sesión');
  return id;
}

/**
 * reading_logs.user_id apunta a profiles, y Auth no crea el perfil al registrarse. Antes de la primera
 * escritura se crea el propio si falta (política insert_own): privado, con un identificador genérico
 * derivado del id de la cuenta y sin nada del correo. El perfil público llegará con DATA-02B2.
 */
export async function ensureOwnProfile(client: SupabaseClient, userId: string): Promise<void> {
  const found = await run<{ id: string }[]>(client.from('profiles').select('id').eq('id', userId).limit(1));
  if (found.length > 0) return;
  const handle = `lector_${userId.replace(/-/g, '').slice(0, 12)}`;
  const inserted = await run<{ id: string }[]>(
    client.from('profiles').insert({ id: userId, handle, display_name: 'Lector', is_public: false }).select('id'),
  );
  if (!inserted[0]) throw new DataError('permission', 'No se pudo crear el perfil');
}

export function createSupabaseCatalog(
  client: SupabaseClient,
): Pick<CatalogRepository, 'listWorks' | 'listSections' | 'getWork' | 'worksByIds' | 'editionsOfWork' | 'editionsByIds'> {
  /**
   * Las portadas van en su propia consulta, no encajadas en la de obras: son un
   * recurso con derechos propios y pueden fallar sin que el catálogo se caiga.
   * Si la consulta falla, se devuelven las obras sin portada.
   */
  const covers = async (): Promise<Map<string, LinkedCover>> => {
    if (!SHOW_LINKED_COVERS) return new Map();
    try {
      const rows = await run<CoverRow[]>(client.from('cover_assets').select(COVER_SELECT).not('source_url', 'is', null));
      return coversFromRows(rows);
    } catch {
      return new Map();
    }
  };

  return {
    async listWorks(filter) {
      const [rows, art] = await Promise.all([
        run<WorkRow[]>(client.from('works').select(WORK_SELECT).order('canonical_title')),
        covers(),
      ]);
      const works = rows.map((row) => workFromRow(row, 'es', art.get(row.id) ?? null));
      return filter?.section ? works.filter((work) => sectionOf(work) === filter.section) : works;
    },
    /** Las secciones que el catálogo declara visibles, en su orden. */
    async listSections() {
      const rows = await run<SectionRow[]>(
        client.from('catalog_sections').select(SECTION_SELECT).eq('is_visible', true).order('sort'),
      );
      return sectionsFromRows(rows);
    },

    /** Una obra concreta. null si no está publicada: RLS no la devuelve. */
    async getWork(id) {
      const [rows, art] = await Promise.all([
        run<WorkRow[]>(client.from('works').select(WORK_SELECT).eq('id', id).limit(1)),
        covers(),
      ]);
      const row = rows[0];
      return row ? workFromRow(row, 'es', art.get(row.id) ?? null) : null;
    },

    async worksByIds(ids) {
      if (ids.length === 0) return [];
      const [rows, art] = await Promise.all([
        run<WorkRow[]>(client.from('works').select(WORK_SELECT).in('id', [...ids])),
        covers(),
      ]);
      return rows.map((row) => workFromRow(row, 'es', art.get(row.id) ?? null));
    },

    /** Las ediciones publicadas de una obra, con su editorial y su ISBN. */
    async editionsOfWork(workId) {
      const rows = await run<EditionRow[]>(
        client
          .from('editions')
          .select(EDITION_SELECT)
          .eq('publications.publication_contents.work_id', workId)
          .eq('catalog_state', 'published'),
      );
      // El filtro sobre la tabla encadenada no descarta la fila principal, solo vacía el
      // encadenado: hay que quedarse con las ediciones que de verdad contienen la obra.
      return rows.map((row) => editionFromRow(row)).filter((edition) => edition.workIds.includes(workId));
    },

    /** Varias ediciones a la vez, para pintar la colección sin una consulta por ejemplar. */
    async editionsByIds(ids) {
      if (ids.length === 0) return [];
      const rows = await run<EditionRow[]>(client.from('editions').select(EDITION_SELECT).in('id', [...ids]));
      return rows.map((row) => editionFromRow(row));
    },
  };
}

/**
 * Mi colección y Deseados. Son de quien tiene la sesión: RLS no deja leer ni escribir lo ajeno,
 * y aquí se filtra además por `user_id` para no mezclar con lo que alguien comparta conmigo.
 */
export function createSupabaseCollection(
  client: SupabaseClient,
): Pick<
  LibraryRepository,
  'myCopies' | 'saveCopy' | 'removeCopy' | 'myWishlist' | 'addWishlistEntry' | 'removeWishlistEntry'
> {
  return {
    async myCopies(): Promise<Copy[]> {
      const userId = await currentUserId(client);
      const rows = await run<CopyRow[]>(
        client.from('copies').select(COPY_SELECT).eq('user_id', userId).order('created_at', { ascending: false }),
      );
      return rows.map((row) => copyFromRow(row));
    },

    /**
     * Crea o cambia un ejemplar. Una misma obra puede tener varios: la clave es la edición,
     * y el mismo usuario puede tener dos ejemplares de la misma edición, uno en papel y otro digital.
     */
    async saveCopy(input: CopyInput): Promise<Copy> {
      const userId = await currentUserId(client);
      if (!input.id) await ensureOwnProfile(client, userId);
      const columns = { edition_id: input.editionId, medium: input.medium };
      const saved = input.id
        ? await run<CopyRow[]>(
            client.from('copies').update(columns).eq('id', input.id).eq('user_id', userId).select(COPY_SELECT),
          )
        : await run<CopyRow[]>(client.from('copies').insert({ user_id: userId, ...columns }).select(COPY_SELECT));
      const row = saved[0];
      // Sin fila devuelta no se guardó nada: RLS lo filtró. Nunca se informa de un éxito.
      if (!row) throw new DataError('permission', 'El ejemplar no se guardó');

      const note = input.note?.trim() ?? '';
      if (note.length > 0) {
        await run(client.from('copy_notes').upsert({ copy_id: row.id, user_id: userId, note }));
      } else if (input.id) {
        await run(client.from('copy_notes').delete().eq('copy_id', row.id).eq('user_id', userId));
      }
      return copyFromRow({ ...row, copy_notes: note.length > 0 ? [{ note }] : null });
    },

    /** Quita un ejemplar propio. Su nota se va con él por `on delete cascade`. */
    async removeCopy(id: string): Promise<void> {
      const userId = await currentUserId(client);
      const deleted = await run<{ id: string }[]>(
        client.from('copies').delete().eq('id', id).eq('user_id', userId).select('id'),
      );
      if (deleted.length === 0) throw new DataError('permission', 'No se quitó ningún ejemplar');
    },

    async myWishlist(): Promise<WishlistEntry[]> {
      const userId = await currentUserId(client);
      const rows = await run<WishlistRow[]>(
        client
          .from('wishlist_entries')
          .select(WISHLIST_SELECT)
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
      );
      return rows.map((row) => wishlistEntryFromRow(row));
    },

    /** Un deseo es de una obra, y opcionalmente de una edición concreta. Nace privado. */
    async addWishlistEntry(workId: string, editionId: string | null): Promise<WishlistEntry> {
      const userId = await currentUserId(client);
      await ensureOwnProfile(client, userId);
      const saved = await run<WishlistRow[]>(
        client
          .from('wishlist_entries')
          .insert({ user_id: userId, work_id: workId, edition_id: editionId, visibility: 'private' })
          .select(WISHLIST_SELECT),
      );
      const row = saved[0];
      if (!row) throw new DataError('permission', 'El deseo no se guardó');
      return wishlistEntryFromRow(row);
    },

    async removeWishlistEntry(id: string): Promise<void> {
      const userId = await currentUserId(client);
      const deleted = await run<{ id: string }[]>(
        client.from('wishlist_entries').delete().eq('id', id).eq('user_id', userId).select('id'),
      );
      if (deleted.length === 0) throw new DataError('permission', 'No se quitó ningún deseo');
    },
  };
}

export function createSupabaseReadings(client: SupabaseClient): Pick<LibraryRepository, 'myReadingLogs' | 'saveReadingLog' | 'removeReadingLogs'> {
  return {
    async myReadingLogs() {
      const userId = await currentUserId(client);
      // RLS ya limita a lo visible; el filtro por user_id deja solo lo propio, no lo de quien sigo.
      const rows = await run<ReadingRowWithNumber[]>(
        client.from('reading_logs').select(READING_SELECT).eq('user_id', userId).order('updated_at', { ascending: false }),
      );
      // Una relectura es otro registro: en Mis lecturas se muestra la más reciente de cada obra.
      const latest = new Map<string, ReadingRowWithNumber>();
      for (const row of rows) {
        const seen = latest.get(row.work_id);
        if (!seen || row.read_number > seen.read_number) latest.set(row.work_id, row);
      }
      return [...latest.values()].map(readingLogFromRow);
    },

    async saveReadingLog(input: ReadingLogInput): Promise<ReadingLog> {
      const userId = await currentUserId(client);
      const columns = { status: input.status, visibility: input.visibility, ...progressColumns(input.progress) };
      const existing = await run<{ id: string; read_number: number }[]>(
        client
          .from('reading_logs')
          .select('id, read_number')
          .eq('user_id', userId)
          .eq('work_id', input.workId)
          .order('read_number', { ascending: false })
          .limit(1),
      );
      const target = existing[0];
      if (!target) await ensureOwnProfile(client, userId);
      const saved = target
        ? await run<ReadingLogRow[]>(client.from('reading_logs').update(columns).eq('id', target.id).select(READING_SELECT))
        : await run<ReadingLogRow[]>(
            client.from('reading_logs').insert({ user_id: userId, work_id: input.workId, ...columns }).select(READING_SELECT),
          );
      const row = saved[0];
      // Sin fila devuelta, nada se guardó: RLS lo filtró. Nunca se informa de un éxito.
      if (!row) throw new DataError('permission', 'La lectura no se guardó');
      return readingLogFromRow(row);
    },

    /**
     * Quita de la cuenta todas las lecturas de una obra, relecturas incluidas.
     * Usa la sesión de quien la pide: la política `delete_own` solo deja borrar
     * lo propio. No toca ejemplares, favoritos, deseados ni listas, que son
     * tablas aparte sin clave ajena a esta. Los eventos de lectura, que sí
     * cuelgan del registro, se van con él por `on delete cascade`.
     */
    async removeReadingLogs(workId: string): Promise<number> {
      const userId = await currentUserId(client);
      const deleted = await run<{ id: string }[]>(
        client.from('reading_logs').delete().eq('user_id', userId).eq('work_id', workId).select('id'),
      );
      // Sin filas devueltas no se borró nada: o no existía, o RLS lo filtró.
      if (deleted.length === 0) throw new DataError('permission', 'No se quitó ninguna lectura');
      return deleted.length;
    },
  };
}

/**
 * El perfil propio y sus cinco favoritas.
 *
 * `profiles` tiene política `update_own` desde el principio, pero hasta la migración
 * `20261205000200` no tenía permiso de columna: una política sin GRANT no deja escribir.
 * Aquí se mandan solo las columnas que la persona cambia; `id`, `created_at` y
 * `updated_at` no se tocan nunca desde la app.
 */
export function createSupabaseProfile(client: SupabaseClient): ProfileRepository {
  const favorites = async (userId: string): Promise<string[]> => {
    const rows = await run<{ work_id: string }[]>(
      client.from('favorite_works').select('work_id, position').eq('user_id', userId).order('position'),
    );
    return rows.map((row) => row.work_id);
  };

  const read = async (userId: string): Promise<UserProfile> => {
    const rows = await run<ProfileRow[]>(client.from('profiles').select(PROFILE_SELECT).eq('id', userId).limit(1));
    const row = rows[0];
    if (!row) throw new DataError('permission', 'No se pudo leer el perfil');
    return profileFromRow(row, await favorites(userId));
  };

  return {
    async myProfile(): Promise<UserProfile> {
      const userId = await currentUserId(client);
      // Quien entró antes de que existiera el perfil no se queda sin él.
      await ensureOwnProfile(client, userId);
      return read(userId);
    },

    async saveProfile(input: ProfileInput): Promise<UserProfile> {
      const userId = await currentUserId(client);
      const columns: Record<string, unknown> = {};
      if (input.handle !== undefined) columns.handle = input.handle;
      if (input.displayName !== undefined) columns.display_name = input.displayName;
      if (input.bio !== undefined) columns.bio = input.bio;
      if (input.ink !== undefined) columns.ink = input.ink;
      if (input.showHeader !== undefined) columns.show_header = input.showHeader;
      if (input.favoritesVisibility !== undefined) columns.favorites_visibility = input.favoritesVisibility;
      if (input.collectionVisibility !== undefined) columns.collection_visibility = input.collectionVisibility;
      if (input.isPublic !== undefined) columns.is_public = input.isPublic;
      if (Object.keys(columns).length === 0) return read(userId);

      const saved = await run<ProfileRow[]>(
        client.from('profiles').update(columns).eq('id', userId).select(PROFILE_SELECT),
      );
      const row = saved[0];
      // Sin fila devuelta no se guardó nada: RLS lo filtró. Nunca se informa de un éxito.
      if (!row) throw new DataError('permission', 'El perfil no se guardó');
      return profileFromRow(row, await favorites(userId));
    },

    /**
     * Las cinco favoritas, en orden. La función del servidor borra y reescribe la lista
     * entera en una transacción, y comprueba el máximo y que no haya repetidas: aquí no
     * se reproduce esa regla, se lee de vuelta lo que quedó guardado.
     */
    async setFavorites(workIds: readonly string[]): Promise<string[]> {
      const userId = await currentUserId(client);
      await ensureOwnProfile(client, userId);
      const { error } = await client.rpc('set_favorite_works', { work_ids: [...workIds] });
      if (error) throw classifyError(error);
      return favorites(userId);
    },

    /**
     * Las cifras del perfil, contadas por el servidor con `head: true`: pide el recuento
     * sin traerse las filas. La media sí necesita las puntuaciones, que son pocas.
     */
    async myStats(): Promise<ProfileStats> {
      const userId = await currentUserId(client);
      const countReadings = async (status: string): Promise<number> => {
        const { count, error } = await client
          .from('reading_logs')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', status);
        if (error) throw classifyError(error);
        return count ?? 0;
      };
      const [finished, reading, ratings] = await Promise.all([
        countReadings('finished'),
        countReadings('reading'),
        run<{ rating: number | null }[]>(client.from('reviews').select('rating').eq('author_id', userId)),
      ]);
      const scored = ratings.flatMap((row) => (row.rating === null ? [] : [Number(row.rating)]));
      return {
        finished,
        reading,
        reviews: ratings.length,
        averageRating:
          scored.length === 0
            ? null
            : Math.round((scored.reduce((sum, value) => sum + value, 0) / scored.length) * 10) / 10,
      };
    },
  };
}

/**
 * Lo social sobre Supabase: perfiles ajenos, reseñas y listas.
 *
 * Quién ve qué lo decide `private.can_view` en el servidor. Aquí no se filtra por
 * permisos: se pide, y lo que no se puede ver sencillamente no llega. Una escritura solo
 * cuenta si vuelve la fila, porque un UPDATE o un DELETE que RLS filtra no da error.
 *
 * Las obras de una lista no se reordenan: añadir pone al final y quitar borra su fila.
 * Reordenar exigiría mover varias posiciones a la vez, y `unique (list_id, position)` lo
 * impide sin una transacción; haría falta una función como `set_favorite_works`. Está
 * dicho en `docs/DEMO_01_SOCIAL.md` en vez de fingir que se puede.
 */
export function createSupabaseSocial(client: SupabaseClient): SocialRepository {
  const authorOf = (row: ReviewRow & { profiles?: Author | null }): Author | null =>
    row.profiles
      ? {
          id: row.profiles.id,
          handle: row.profiles.handle,
          displayName: row.profiles.displayName ?? (row.profiles as unknown as { display_name: string }).display_name,
          ink: row.profiles.ink,
        }
      : null;

  const withAuthors = (rows: (ReviewRow & { profiles?: Author | null })[]): ReviewWithAuthor[] =>
    rows.map((row) => ({ review: reviewFromRow(row), author: authorOf(row) }));

  const readList = async (id: string): Promise<ReadingList> => {
    const rows = await run<ListRow[]>(client.from('lists').select(LIST_WITH_ITEMS).eq('id', id).limit(1));
    const row = rows[0];
    if (!row) throw new DataError('permission', 'La lista no está disponible');
    return listFromRow(row);
  };

  const columnsOf = (input: ListInput) => ({
    title: input.title,
    description: input.description,
    visibility: input.visibility,
  });

  return {
    async profileByHandle(handle: string): Promise<UserProfile | null> {
      const rows = await run<ProfileRow[]>(
        client.from('profiles').select(PROFILE_SELECT).eq('handle', handle).limit(1),
      );
      const row = rows[0];
      if (!row) return null;
      // Las favoritas tienen su propia visibilidad: si RLS no las deja ver, no llegan.
      const favorites = await run<{ work_id: string }[]>(
        client.from('favorite_works').select('work_id, position').eq('user_id', row.id).order('position'),
      );
      return profileFromRow(row, favorites.map((item) => item.work_id));
    },

    async reviewsOfWork(workId: string): Promise<ReviewWithAuthor[]> {
      const rows = await run<(ReviewRow & { profiles?: Author | null })[]>(
        client.from('reviews').select(REVIEW_WITH_AUTHOR).eq('work_id', workId).order('created_at', { ascending: false }),
      );
      return withAuthors(rows);
    },

    async myReviewOfWork(workId: string): Promise<Review | null> {
      const userId = await currentUserId(client);
      const rows = await run<ReviewRow[]>(
        client.from('reviews').select(REVIEW_SELECT).eq('work_id', workId).eq('author_id', userId).limit(1),
      );
      return rows[0] ? reviewFromRow(rows[0]) : null;
    },

    /**
     * Una reseña por persona y obra, así que se escribe con `upsert` sobre esa pareja:
     * dos envíos no crean dos reseñas.
     */
    async saveReview(input: ReviewInput): Promise<Review> {
      const userId = await currentUserId(client);
      await ensureOwnProfile(client, userId);
      const saved = await run<ReviewRow[]>(
        client
          .from('reviews')
          .upsert(
            {
              author_id: userId,
              work_id: input.workId,
              rating: input.rating,
              body: input.body.trim().length === 0 ? null : input.body.trim(),
              has_spoilers: input.hasSpoilers,
              visibility: input.visibility,
            },
            { onConflict: 'author_id,work_id' },
          )
          .select(REVIEW_SELECT),
      );
      const row = saved[0];
      if (!row) throw new DataError('permission', 'La reseña no se guardó');
      return reviewFromRow(row);
    },

    async removeReview(workId: string): Promise<void> {
      const userId = await currentUserId(client);
      const removed = await run<{ id: string }[]>(
        client.from('reviews').delete().eq('work_id', workId).eq('author_id', userId).select('id'),
      );
      if (removed.length === 0) throw new DataError('permission', 'La reseña no se borró');
    },

    async listsOf(userId: string): Promise<ReadingList[]> {
      const rows = await run<ListRow[]>(
        client.from('lists').select(LIST_WITH_ITEMS).eq('owner_id', userId).order('created_at', { ascending: false }),
      );
      return rows.map(listFromRow);
    },

    async myLists(): Promise<ReadingList[]> {
      const userId = await currentUserId(client);
      return this.listsOf(userId);
    },

    async listById(id: string): Promise<ReadingList | null> {
      const rows = await run<ListRow[]>(client.from('lists').select(LIST_WITH_ITEMS).eq('id', id).limit(1));
      return rows[0] ? listFromRow(rows[0]) : null;
    },

    async createList(input: ListInput): Promise<ReadingList> {
      const userId = await currentUserId(client);
      await ensureOwnProfile(client, userId);
      const created = await run<ListRow[]>(
        client.from('lists').insert({ owner_id: userId, ...columnsOf(input) }).select(LIST_SELECT),
      );
      const row = created[0];
      if (!row) throw new DataError('permission', 'La lista no se creó');
      return listFromRow(row);
    },

    async saveList(id: string, input: ListInput): Promise<ReadingList> {
      const saved = await run<ListRow[]>(
        client.from('lists').update(columnsOf(input)).eq('id', id).select(LIST_SELECT),
      );
      if (!saved[0]) throw new DataError('permission', 'La lista no se guardó');
      return readList(id);
    },

    async removeList(id: string): Promise<void> {
      const removed = await run<{ id: string }[]>(client.from('lists').delete().eq('id', id).select('id'));
      if (removed.length === 0) throw new DataError('permission', 'La lista no se borró');
    },

    /**
     * Al final de la lista. La posición se calcula leyendo la última: con una sola
     * persona escribiendo en su lista no hay carrera, y si la hubiera el índice único
     * `(list_id, position)` lo rechazaría en vez de colar dos obras en el mismo puesto.
     */
    async addToList(listId: string, workId: string): Promise<ReadingList> {
      const current = await readList(listId);
      if (current.workIds.includes(workId)) return current;
      const last = await run<{ position: number }[]>(
        client.from('list_items').select('position').eq('list_id', listId).order('position', { ascending: false }).limit(1),
      );
      const added = await run<{ work_id: string }[]>(
        client
          .from('list_items')
          .insert({ list_id: listId, work_id: workId, position: (last[0]?.position ?? 0) + 1 })
          .select('work_id'),
      );
      if (added.length === 0) throw new DataError('permission', 'La obra no se añadió');
      return readList(listId);
    },

    async removeFromList(listId: string, workId: string): Promise<ReadingList> {
      const removed = await run<{ work_id: string }[]>(
        client.from('list_items').delete().eq('list_id', listId).eq('work_id', workId).select('work_id'),
      );
      if (removed.length === 0) throw new DataError('permission', 'La obra no se quitó');
      return readList(listId);
    },

    async publicLists(limit = 20): Promise<ReadingList[]> {
      const rows = await run<ListRow[]>(
        client
          .from('lists')
          .select(LIST_WITH_ITEMS)
          .eq('visibility', 'public')
          .order('created_at', { ascending: false })
          .limit(limit),
      );
      return rows.map(listFromRow);
    },

    async publicReviews(limit = 20): Promise<ReviewWithAuthor[]> {
      const rows = await run<(ReviewRow & { profiles?: Author | null })[]>(
        client
          .from('reviews')
          .select(REVIEW_WITH_AUTHOR)
          .eq('visibility', 'public')
          .order('created_at', { ascending: false })
          .limit(limit),
      );
      return withAuthors(rows);
    },
  };
}
