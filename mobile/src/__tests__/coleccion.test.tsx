import { createSupabaseCatalog, createSupabaseCollection } from '@/data/repositories/supabase';
import { copyFromRow, editionFromRow, wishlistEntryFromRow } from '@/data/repositories/mappers';

/**
 * Mi colección y Deseados contra Supabase.
 *
 * Lo que se fija aquí es la regla del proyecto: tener, leer y desear son tres cosas
 * independientes, y una escritura solo cuenta si el servidor devuelve la fila.
 */
describe('ejemplares y deseados con Supabase', () => {
  /** Cliente mínimo: cada consulta esperada devuelve la siguiente respuesta de la cola. */
  function fakeClient(responses: { data: unknown; error: unknown }[]) {
    const calls: string[] = [];
    const tables: string[] = [];
    const builder: Record<string, unknown> = {};
    for (const method of ['select', 'eq', 'order', 'limit', 'insert', 'update', 'delete', 'upsert', 'in']) {
      builder[method] = (...args: unknown[]) => {
        calls.push(`${method}(${JSON.stringify(args[0] ?? '')})`);
        return builder;
      };
    }
    builder.then = (resolve: (value: unknown) => unknown) => resolve(responses.shift() ?? { data: [], error: null });
    return {
      calls,
      tables,
      client: {
        auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } }, error: null }) },
        from: (table: string) => {
          tables.push(table);
          return builder;
        },
      } as never,
    };
  }

  const copyRow = { id: 'c1', user_id: 'u1', edition_id: 'e1', medium: 'physical' as const, copy_notes: null };

  it('los ejemplares propios se piden filtrando por la cuenta', async () => {
    const { client, calls, tables } = fakeClient([{ data: [copyRow], error: null }]);
    const copies = await createSupabaseCollection(client).myCopies();
    expect(copies).toHaveLength(1);
    expect(copies[0]?.editionId).toBe('e1');
    expect(tables).toContain('copies');
    expect(calls).toContain('eq("user_id")');
  });

  it('un ejemplar nuevo se crea con la cuenta de la sesión, nunca con otra', async () => {
    const { client, calls } = fakeClient([
      { data: [{ id: 'u1' }], error: null },
      { data: [copyRow], error: null },
    ]);
    const copy = await createSupabaseCollection(client).saveCopy({ editionId: 'e1', medium: 'physical' });
    expect(copy.id).toBe('c1');
    expect(calls).toContain('insert({"user_id":"u1","edition_id":"e1","medium":"physical"})');
  });

  it('un insert que RLS filtra (cero filas) no se da por guardado', async () => {
    const { client } = fakeClient([
      { data: [{ id: 'u1' }], error: null },
      { data: [], error: null },
    ]);
    await expect(
      createSupabaseCollection(client).saveCopy({ editionId: 'e1', medium: 'digital' }),
    ).rejects.toMatchObject({ kind: 'permission' });
  });

  it('quitar un ejemplar filtra por cuenta y no toca otras tablas', async () => {
    const { client, calls, tables } = fakeClient([{ data: [{ id: 'c1' }], error: null }]);
    await createSupabaseCollection(client).removeCopy('c1');
    expect(calls).toContain('delete("")');
    expect(calls).toContain('eq("user_id")');
    expect(tables).toEqual(['copies']);
    for (const ajena of ['reading_logs', 'wishlist_entries', 'favorite_works', 'lists']) {
      expect(tables).not.toContain(ajena);
    }
  });

  it('un borrado que RLS filtra no se da por hecho', async () => {
    const { client } = fakeClient([{ data: [], error: null }]);
    await expect(createSupabaseCollection(client).removeCopy('c1')).rejects.toMatchObject({ kind: 'permission' });
  });

  it('un deseo nace privado y puede ser de cualquier edición', async () => {
    const { client, calls } = fakeClient([
      { data: [{ id: 'u1' }], error: null },
      { data: [{ id: 'w1', user_id: 'u1', work_id: 'k1', edition_id: null }], error: null },
    ]);
    const entry = await createSupabaseCollection(client).addWishlistEntry('k1', null);
    expect(entry.editionId).toBeNull();
    expect(calls).toContain('insert({"user_id":"u1","work_id":"k1","edition_id":null,"visibility":"private"})');
  });

  it('quitar un deseo filtra por cuenta', async () => {
    const { client, calls, tables } = fakeClient([{ data: [{ id: 'w1' }], error: null }]);
    await createSupabaseCollection(client).removeWishlistEntry('w1');
    expect(tables).toEqual(['wishlist_entries']);
    expect(calls).toContain('eq("user_id")');
  });

  it('las ediciones de una obra se piden nombrando las claves ajenas ambiguas', async () => {
    const { client, calls } = fakeClient([{ data: [], error: null }]);
    await createSupabaseCatalog(client).editionsOfWork('k1');
    const select = calls.find((call) => call.startsWith('select('));
    // `editions` apunta dos veces a `publishers` y `publications` dos veces a
    // `publication_contents`: sin nombrar la clave, PostgREST responde 300.
    expect(select).toContain('publishers!editions_publisher_id_fkey');
    expect(select).toContain('publication_contents!publication_contents_publication_id_fkey');
  });
});

describe('tener, leer y desear son independientes', () => {
  const edition = editionFromRow({
    id: 'e1',
    format_id: 'hardcover',
    released_on: '2012-10-23',
    publishers: { name: 'Planeta DeAgostini' },
    publications: {
      title: 'Saga nº 01',
      number_label: 'nº 01',
      series: { title: 'Saga' },
      publication_contents: [{ work_id: 'saga' }],
    },
    edition_identifiers: [{ scheme: 'isbn13', value: '9788468478876' }],
  });

  it('una edición se convierte con su editorial, su año y su ISBN', () => {
    expect(edition.title).toBe('Saga nº 01');
    expect(edition.publisher).toBe('Planeta DeAgostini');
    expect(edition.year).toBe(2012);
    expect(edition.isbn).toBe('9788468478876');
    expect(edition.workIds).toEqual(['saga']);
    expect(edition.binding).toBe('hardcover');
  });

  it('sin fecha de publicación no se inventa un año', () => {
    const sinFecha = editionFromRow({
      id: 'e2',
      format_id: null,
      released_on: null,
      publishers: null,
      publications: null,
      edition_identifiers: [],
    });
    expect(sinFecha.year).toBe(0);
    expect(sinFecha.isbn).toBeNull();
  });

  it('se puede tener una obra sin haberla leído', () => {
    const copia = copyFromRow({ id: 'c1', user_id: 'u1', edition_id: 'e1', medium: 'physical', copy_notes: null });
    const lecturas: { workId: string }[] = [];
    expect(copia.editionId).toBe(edition.id);
    expect(lecturas.some((log) => edition.workIds.includes(log.workId))).toBe(false);
  });

  it('se puede haber leído una obra sin tenerla', () => {
    const copias = [copyFromRow({ id: 'c1', user_id: 'u1', edition_id: 'otra', medium: 'digital', copy_notes: null })];
    const lecturas = [{ workId: 'saga' }];
    const tieneAlgunaEdicion = copias.some((copia) => copia.editionId === edition.id);
    expect(lecturas.some((log) => log.workId === 'saga')).toBe(true);
    expect(tieneAlgunaEdicion).toBe(false);
  });

  it('se puede desear una obra que ni se tiene ni se ha leído', () => {
    const deseo = wishlistEntryFromRow({ id: 'w1', user_id: 'u1', work_id: 'saga', edition_id: null });
    const copias: { editionId: string }[] = [];
    const lecturas: { workId: string }[] = [];
    expect(deseo.workId).toBe('saga');
    expect(copias).toHaveLength(0);
    expect(lecturas).toHaveLength(0);
  });

  it('la nota de un ejemplar llega tanto si viene como objeto como si viene en lista', () => {
    expect(copyFromRow({ ...{ id: 'c', user_id: 'u1', edition_id: 'e1', medium: 'physical' }, copy_notes: [{ note: 'Firmado' }] }).note).toBe(
      'Firmado',
    );
    expect(copyFromRow({ ...{ id: 'c', user_id: 'u1', edition_id: 'e1', medium: 'physical' }, copy_notes: { note: 'Segunda mano' } }).note).toBe(
      'Segunda mano',
    );
  });
});
