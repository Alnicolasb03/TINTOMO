import type { SupabaseClient } from '@supabase/supabase-js';

import type { ReadingLog, ReadingProgress } from '@/domain/library';
import { sectionOf } from '@/domain/taxonomy';
import { readingLogFromRow, workFromRow, type ReadingLogRow, type WorkRow } from '@/data/repositories/mappers';
import type { CatalogRepository, LibraryRepository, ReadingLogInput } from '@/data/repositories/types';
import { classifyError, DataError } from '@/data/supabase/errors';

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

const READING_SELECT = 'id, user_id, work_id, status, progress_unit, progress_current, progress_total, visibility, read_number';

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

export function createSupabaseCatalog(client: SupabaseClient): Pick<CatalogRepository, 'listWorks' | 'worksByIds'> {
  return {
    async listWorks(filter) {
      const rows = await run<WorkRow[]>(client.from('works').select(WORK_SELECT).order('canonical_title'));
      const works = rows.map((row) => workFromRow(row));
      return filter?.section ? works.filter((work) => sectionOf(work) === filter.section) : works;
    },
    async worksByIds(ids) {
      if (ids.length === 0) return [];
      const rows = await run<WorkRow[]>(client.from('works').select(WORK_SELECT).in('id', [...ids]));
      return rows.map((row) => workFromRow(row));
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
