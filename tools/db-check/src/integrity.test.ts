import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import type { PGlite } from '@electric-sql/pglite';

import { createDb, failure, isolated, migrationFiles, USERS, WORKS } from './harness.ts';

let db: PGlite;
before(async () => {
  db = await createDb();
});
after(async () => {
  await db.close();
});

const one = async <T>(sql: string, params: unknown[] = []) => (await db.query<T>(sql, params)).rows[0] as T;
const rejects = async (sql: string, params: unknown[] = []) => {
  let message: string | null = null;
  await isolated(db, async () => {
    message = await failure(db.query(sql, params));
  });
  return message as string | null;
};

describe('migraciones', () => {
  it('siguen el formato de Supabase y se aplican en orden sobre una base vacía', async () => {
    const files = migrationFiles();
    assert.equal(files.length, 15);
    assert.deepEqual(files, [...files].sort());
    const fresh = await createDb({ seed: false });
    const { works } = (await fresh.query<{ works: number }>('select count(*)::int works from works')).rows[0]!;
    assert.equal(works, 0, 'sin seed no hay ninguna obra: las migraciones no traen catálogo inventado');
    await fresh.close();
  });

  it('cada cual puede cambiar las columnas de su propio perfil, y solo esas', async () => {
    // Una política sin GRANT no permite escribir: `update_own` ya existía, el permiso de
    // columna llegó en 20261205000200.
    const rows = (await db.query<{ column_name: string }>(
      `select column_name from information_schema.column_privileges
       where grantee = 'authenticated' and table_schema = 'public' and table_name = 'profiles'
         and privilege_type = 'UPDATE' order by column_name`,
    )).rows;
    assert.deepEqual(rows.map((row) => row.column_name), [
      'bio',
      'collection_visibility',
      'display_name',
      'favorites_visibility',
      'handle',
      'ink',
      'is_public',
      'locale',
      'show_header',
    ], 'id, created_at y updated_at quedan fuera a propósito');
  });

  it('todas las tablas de public tienen RLS activado', async () => {
    const rows = (await db.query<{ relname: string }>(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`,
    )).rows;
    assert.deepEqual(rows, []);
  });
});

describe('integridad del catálogo', () => {
  it('rechaza un ISBN-13 con el dígito de control mal', async () => {
    const edition = '60000000-0000-4000-8000-000000000001';
    assert.match(
      (await rejects(`insert into edition_identifiers (edition_id, scheme, value) values ($1, 'isbn13', '9780000000001')`, [edition])) ?? '',
      /isbn13_checksum/,
    );
    // ISBN sintético con dígito de control correcto: solo prueba el cálculo, no es un libro.
    assert.equal(await rejects(`insert into edition_identifiers (edition_id, scheme, value) values ($1, 'isbn13', '9780000000002')`, [edition]), null);
  });

  it('un mismo ISBN en dos ediciones se admite y se puede detectar como conflicto', async () => {
    await isolated(db, async () => {
      await db.query(`insert into edition_identifiers (edition_id, scheme, value) values
        ('60000000-0000-4000-8000-000000000001', 'isbn13', '9780000000002'),
        ('60000000-0000-4000-8000-000000000002', 'isbn13', '9780000000002')`);
      const { n } = await one<{ n: number }>(
        `select count(distinct edition_id)::int n from edition_identifiers where scheme = 'isbn13' and value = '9780000000002'`,
      );
      assert.equal(n, 2);
    });
  });

  it('el ISBN no es clave de ninguna obra: works no tiene columna de ISBN', async () => {
    const cols = (await db.query<{ column_name: string }>(
      `select column_name from information_schema.columns where table_schema = 'public' and table_name = 'works'`,
    )).rows.map((row) => row.column_name);
    assert.ok(!cols.some((name) => name.includes('isbn')));
    const pk = await one<{ type: string }>(
      `select format_type(a.atttypid, a.atttypmod) type from pg_index i
       join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
       where i.indrelid = 'public.works'::regclass and i.indisprimary`,
    );
    assert.equal(pk.type, 'uuid');
  });

  it('un recopilatorio contiene dos obras sin duplicarlas', async () => {
    const rows = (await db.query<{ canonical_title: string }>(
      `select w.canonical_title from publication_contents pc join works w on w.id = pc.work_id
       where pc.publication_id = '50000000-0000-4000-8000-000000000003' order by pc.position`,
    )).rows;
    assert.deepEqual(rows.map((row) => row.canonical_title), ['Mareas de óxido', 'Faro de papel']);
    const { n } = await one<{ n: number }>(`select count(*)::int n from works where canonical_title = 'Mareas de óxido'`);
    assert.equal(n, 1);
  });

  it('una obra se encuentra desde todas las ediciones que la contienen', async () => {
    const rows = (await db.query<{ id: string }>(
      `select e.id from editions e join publication_contents pc on pc.publication_id = e.publication_id
       where pc.work_id = $1 order by e.id`,
      [WORKS.mareas],
    )).rows;
    assert.equal(rows.length, 2, 'tomo suelto y recopilatorio');
  });

  it('un tomo de manga recoge un tramo de capítulos de su obra, y no de otra', async () => {
    const range = await one<{ from_label: string; to_label: string }>(
      `select cf.number_label from_label, ct.number_label to_label from publication_contents pc
       join chapters cf on cf.id = pc.chapter_from_id join chapters ct on ct.id = pc.chapter_to_id
       where pc.publication_id = '50000000-0000-4000-8000-000000000004'`,
    );
    assert.deepEqual(range, { from_label: '1', to_label: '3' });
    const message = await rejects(
      `insert into publication_contents (publication_id, work_id, position, chapter_from_id, chapter_to_id)
       values ('50000000-0000-4000-8000-000000000001', $1, 9, '70000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000002')`,
      [WORKS.cartografa],
    );
    assert.match(message ?? '', /no pertenecen a la obra/);
  });

  it('una edición exige una publicación existente', async () => {
    assert.match(
      (await rejects(`insert into editions (publication_id) values (gen_random_uuid())`)) ?? '',
      /foreign key/,
    );
  });

  it('un sello debe pertenecer a la editorial de la edición', async () => {
    const message = await rejects(
      `update editions set imprint_id = '30000000-0000-4000-8000-000000000003', publisher_id = '30000000-0000-4000-8000-000000000002'
       where id = '60000000-0000-4000-8000-000000000002'`,
    );
    assert.match(message ?? '', /no pertenece a la editorial/);
  });

  it('el traductor se acredita en la edición; no puede acreditarse en la obra', async () => {
    const message = await rejects(
      `insert into credits (person_id, role_id, work_id) values ('20000000-0000-4000-8000-000000000014', 'translator', $1)`,
      [WORKS.kofu],
    );
    assert.match(message ?? '', /no se aplica a work/);
  });

  it('no se puede borrar una obra con lecturas registradas', async () => {
    assert.match((await rejects(`delete from works where id = $1`, [WORKS.kofu])) ?? '', /foreign key/);
  });

  it('la fecha de salida lleva su precisión, y una precisión de año no esconde un día inventado', async () => {
    // Fecha sin precisión: no se sabría si el día está comprobado.
    assert.match(
      (await rejects(`update editions set released_precision = null where id = '60000000-0000-4000-8000-000000000001'`)) ?? '',
      /released_needs_precision/,
    );
    // Precisión de año con un día concreto: afirmaría un día que nadie ha verificado.
    assert.match(
      (await rejects(
        `update editions set released_on = '2007-03-15', released_precision = 'year' where id = '60000000-0000-4000-8000-000000000001'`,
      )) ?? '',
      /released_precision_start_of_unit/,
    );
    // El año verificado sí se puede guardar: el 1 de enero con precisión de año.
    assert.equal(
      await rejects(
        `update editions set released_on = '2007-01-01', released_precision = 'year' where id = '60000000-0000-4000-8000-000000000001'`,
      ),
      null,
    );
  });

  it('una edición anunciada no tiene fecha real y su fecha prevista lleva precisión', async () => {
    assert.match(
      (await rejects(`update editions set released_on = '2027-03-10' where id = '60000000-0000-4000-8000-000000000011'`)) ?? '',
      /announced_not_released/,
    );
    assert.match(
      (await rejects(`update editions set expected_precision = null where id = '60000000-0000-4000-8000-000000000011'`)) ?? '',
      /expected_needs_precision/,
    );
  });
});

describe('taxonomías', () => {
  it('demografía y género son esquemas distintos y una obra puede tener varios géneros', async () => {
    const rows = (await db.query<{ scheme_id: string; slug: string }>(
      `select t.scheme_id, t.slug from work_terms wt join taxonomy_terms t on t.id = wt.term_id
       where wt.work_id = $1 order by t.scheme_id, t.slug`,
      [WORKS.kofu],
    )).rows;
    assert.deepEqual(rows, [
      { scheme_id: 'demography', slug: 'seinen' },
      { scheme_id: 'genre', slug: 'drama' },
      { scheme_id: 'genre', slug: 'slice_of_life' },
      { scheme_id: 'tradition', slug: 'manga' },
    ]);
  });

  it('las cinco demografías existen y ninguna está en el esquema de géneros', async () => {
    const demographies = (await db.query<{ slug: string }>(`select slug from taxonomy_terms where scheme_id = 'demography' order by sort`)).rows;
    assert.deepEqual(demographies.map((row) => row.slug), ['shonen', 'seinen', 'shojo', 'josei', 'kodomo']);
    const { n } = await one<{ n: number }>(
      `select count(*)::int n from taxonomy_terms where scheme_id = 'genre' and slug in ('shonen', 'seinen', 'shojo', 'josei', 'kodomo')`,
    );
    assert.equal(n, 0);
  });

  it('una obra puede tener varias demografías o tradiciones, pero un solo término principal por esquema', async () => {
    await isolated(db, async () => {
      await db.query(
        `insert into work_terms (work_id, term_id, certainty) select $1, id, 'probable' from taxonomy_terms where scheme_id = 'demography' and slug = 'shonen'`,
        [WORKS.kofu],
      );
      const { n } = await one<{ n: number }>(
        `select count(*)::int n from work_terms wt join taxonomy_terms t on t.id = wt.term_id where wt.work_id = $1 and t.scheme_id = 'demography'`,
        [WORKS.kofu],
      );
      assert.equal(n, 2);
    });
    assert.match(
      (await rejects(
        `insert into work_terms (work_id, term_id, is_primary) select $1, id, true from taxonomy_terms where scheme_id = 'tradition' and slug = 'manhwa'`,
        [WORKS.kofu],
      )) ?? '',
      /término principal de tradition/,
    );
  });

  it('un término hijo debe ser de su mismo esquema', async () => {
    const message = await rejects(
      `insert into taxonomy_terms (scheme_id, slug, parent_id)
       select 'genre', 'prueba', id from taxonomy_terms where scheme_id = 'demography' and slug = 'shonen'`,
    );
    assert.match(message ?? '', /mismo esquema|pertenecer al esquema/);
  });

  it('isekai cuelga de fantasía y mecha de ciencia ficción', async () => {
    const rows = (await db.query<{ child: string; parent: string }>(
      `select c.slug child, p.slug parent from taxonomy_terms c join taxonomy_terms p on p.id = c.parent_id order by c.slug`,
    )).rows;
    assert.deepEqual(rows, [
      { child: 'isekai', parent: 'fantasia' },
      { child: 'mecha', parent: 'ciencia_ficcion' },
    ]);
  });

  it('las secciones salen de datos: las tres visibles, manhwa y manhua aparte de manga', async () => {
    const sections = (await db.query<{ id: string; is_visible: boolean }>(`select id, is_visible from catalog_sections order by sort`)).rows;
    assert.deepEqual(sections, [
      { id: 'comics', is_visible: true },
      { id: 'manga', is_visible: true },
      { id: 'manhwa_manhua', is_visible: true },
    ]);
    const bySection = (await db.query<{ section_id: string; n: number }>(
      `select st.section_id, count(distinct wt.work_id)::int n from catalog_section_terms st
       join work_terms wt on wt.term_id = st.term_id group by st.section_id order by st.section_id`,
    )).rows;
    // Demo: 9 cómics (estadounidenses, españoles y uno franco-belga) y 3 manga.
    assert.deepEqual(bySection, [
      { section_id: 'comics', n: 9 },
      { section_id: 'manga', n: 3 },
    ]);
  });

  it('Marvel, DC e Image son accesos de editorial, no géneros, y se añaden más sin código', async () => {
    const rows = (await db.query<{ name: string; kind: string }>(
      `select p.name, p.kind from catalog_shortcuts s join publishers p on p.id = s.publisher_id
       where s.section_id = 'comics' order by s.sort`,
    )).rows;
    assert.deepEqual(rows, [
      { name: 'Marvel', kind: 'publisher' },
      { name: 'DC', kind: 'publisher' },
      { name: 'Image Comics', kind: 'publisher' },
    ]);
    const { n } = await one<{ n: number }>(`select count(*)::int n from taxonomy_terms where slug in ('marvel', 'dc', 'image')`);
    assert.equal(n, 0);
    await isolated(db, async () => {
      await db.query(`insert into publishers (name, country_code) values ('Editorial nueva (ficticia)', 'ES')`);
      await db.query(`insert into catalog_shortcuts (section_id, publisher_id, sort)
        select 'comics', id, 4 from publishers where name = 'Editorial nueva (ficticia)'`);
      const { total } = await one<{ total: number }>(`select count(*)::int total from catalog_shortcuts where section_id = 'comics'`);
      assert.equal(total, 4);
    });
  });

  it('la editorial original se distingue de la española', async () => {
    const original = await one<{ name: string; country_code: string }>(
      `select p.name, p.country_code from work_publishers wp join publishers p on p.id = wp.publisher_id
       where wp.work_id = $1 and wp.role = 'original'`,
      [WORKS.kofu],
    );
    assert.equal(original.country_code, 'JP');
    const spanish = await one<{ country_code: string }>(
      `select p.country_code from editions e join publishers p on p.id = e.publisher_id
       where e.id = '60000000-0000-4000-8000-000000000004'`,
    );
    assert.equal(spanish.country_code, 'ES');
  });
});

describe('portadas y procedencia', () => {
  it('arte generado o propio no puede asignarse a una obra real', async () => {
    await isolated(db, async () => {
      await db.query(`insert into works (id, canonical_title, is_fictional_demo) values ('10000000-0000-4000-8000-0000000000aa', 'Obra real (prueba)', false)`);
      const message = await failure(db.query(
        `insert into cover_assets (work_id, storage_path, width, height, alt_text, origin)
         values ('10000000-0000-4000-8000-0000000000aa', 'x.jpg', 360, 540, 'Prueba', 'ai_generated')`,
      ));
      assert.match(message ?? '', /asignado a una obra real/);
    });
    assert.equal(
      await rejects(
        `insert into cover_assets (work_id, storage_path, width, height, alt_text, origin, status)
         values ($1, 'demo.jpg', 360, 540, 'Boceto', 'ai_generated', 'prototype')`,
        [WORKS.kofu],
      ),
      null,
    );
  });

  it('una portada no puede aprobarse sin base de uso documentada', async () => {
    const message = await rejects(
      `insert into cover_assets (work_id, storage_path, width, height, alt_text, origin, status)
       values ($1, 'demo.jpg', 360, 540, 'Boceto', 'licensed', 'approved')`,
      [WORKS.kofu],
    );
    assert.match(message ?? '', /approved_needs_rights/);
  });

  it('una fuente aprobada exige fecha de revisión de condiciones', async () => {
    assert.match(
      (await rejects(`insert into metadata_sources (id, name, license, status) values ('prueba', 'Prueba', 'X', 'approved')`)) ?? '',
      /approved_needs_review/,
    );
  });

  it('las fuentes externas de CAT-01 quedan pendientes de revisión, no aprobadas', async () => {
    const rows = (await db.query<{ id: string }>(`select id from metadata_sources where status = 'approved' order by id`)).rows;
    assert.deepEqual(rows.map((row) => row.id), ['tintomo-demo', 'tintomo-editorial']);
  });
});

describe('biblioteca personal', () => {
  it('lectura, ejemplar y deseo son registros independientes', async () => {
    const row = await one<{ read: boolean; owned: boolean; wanted: boolean }>(
      `select
         exists (select 1 from reading_logs where user_id = $1 and work_id = $2) read,
         exists (select 1 from copies c join editions e on e.id = c.edition_id
                 join publication_contents pc on pc.publication_id = e.publication_id
                 where c.user_id = $1 and pc.work_id = $2) owned,
         exists (select 1 from wishlist_entries where user_id = $1 and work_id = $2) wanted`,
      [USERS.ines, WORKS.herbario],
    );
    assert.deepEqual(row, { read: true, owned: false, wanted: false });
  });

  it('valida progreso, valoraciones y favoritos', async () => {
    assert.match(
      (await rejects(`update reading_logs set progress_current = 20 where user_id = $1 and work_id = $2`, [USERS.ines, WORKS.kofu])) ?? '',
      /progress_within_total/,
    );
    assert.match(
      (await rejects(`update reviews set rating = 3.3 where id = '90000000-0000-4000-8000-000000000001'`)) ?? '',
      /rating_check/,
    );
    assert.match(
      (await rejects(`insert into favorite_works (user_id, work_id, position) values ($1, $2, 6)`, [USERS.ines, WORKS.faro])) ?? '',
      /position_check/,
    );
    assert.match(
      (await rejects(`insert into reviews (author_id, work_id) values ($1, $2)`, [USERS.teo, WORKS.faro])) ?? '',
      /review_has_content/,
    );
  });

  it('el identificador es único sin distinguir mayúsculas y nadie se sigue a sí mismo', async () => {
    await isolated(db, async () => {
      await db.query(`insert into auth.users (id) values ('a0000000-0000-4000-8000-0000000000ff')`);
      const message = await failure(db.query(
        `insert into profiles (id, handle, display_name) values ('a0000000-0000-4000-8000-0000000000ff', 'ines_demo', 'Copia')`,
      ));
      assert.match(message ?? '', /profiles_handle/);
    });
    assert.match(
      (await rejects(`insert into follows (follower_id, followee_id) values ($1, $1)`, [USERS.ines])) ?? '',
      /follow_not_self/,
    );
  });

  it('bloquear rompe el seguimiento en los dos sentidos', async () => {
    await isolated(db, async () => {
      await db.query(`insert into blocks (blocker_id, blocked_id) values ($1, $2)`, [USERS.ines, USERS.bruno]);
      const { n } = await one<{ n: number }>(
        `select count(*)::int n from follows where $1 in (follower_id, followee_id) and $2 in (follower_id, followee_id)`,
        [USERS.ines, USERS.bruno],
      );
      assert.equal(n, 0);
    });
  });

  it('al borrar una cuenta desaparecen sus datos personales, y el catálogo queda', async () => {
    await isolated(db, async () => {
      await db.query(`delete from auth.users where id = $1`, [USERS.ines]);
      const left = await one<{ logs: number; copies: number; notes: number; works: number }>(
        `select (select count(*)::int from reading_logs where user_id = $1) logs,
                (select count(*)::int from copies where user_id = $1) copies,
                (select count(*)::int from copy_notes where user_id = $1) notes,
                (select count(*)::int from works) works`,
        [USERS.ines],
      );
      assert.deepEqual(left, { logs: 0, copies: 0, notes: 0, works: 13 });
    });
  });

  it('las recomendaciones guardan sus motivos y las afinidades no nombran a nadie', async () => {
    assert.match(
      (await rejects(
        `with r as (insert into recommendations (user_id, work_id, score, algorithm_version) values ($1, $2, 1, 'v0') returning id)
         insert into recommendation_reasons (recommendation_id, kind, related_work_id) select id, 'similar_readers', $2 from r`,
        [USERS.ines, WORKS.faro],
      )) ?? '',
      /reason_target/,
    );
  });
});

describe('portadas', () => {
  const EDITION = '60000000-0000-4000-8000-000000000001';
  const link = (overrides: Record<string, string | null> = {}) => {
    const row = {
      edition_id: `'${EDITION}'`,
      storage_path: 'null',
      source_url: `'https://covers.openlibrary.org/b/isbn/9788468471525-M.jpg'`,
      origin: `'external_link'`,
      ...overrides,
    };
    return `insert into cover_assets (edition_id, storage_path, source_url, width, height, alt_text, origin)
            values (${row.edition_id}, ${row.storage_path}, ${row.source_url}, 300, 450, 'Portada de prueba', ${row.origin})`;
  };

  it('una portada enlazada se guarda sin alojar el archivo', async () => {
    assert.equal(await rejects(link()), null);
  });

  it('una portada está alojada o enlazada, nunca en los dos sitios ni en ninguno', async () => {
    assert.match(
      (await rejects(link({ storage_path: `'portadas/prueba.jpg'` }))) ?? '',
      /cover_one_location/,
      'con archivo y enlace a la vez no se sabría qué se está mostrando',
    );
    assert.match(
      (await rejects(link({ source_url: 'null', origin: `'own'` }))) ?? '',
      /cover_one_location/,
      'sin archivo ni enlace la fila no apunta a ninguna imagen',
    );
  });

  it('el origen dice la verdad sobre de dónde sale la imagen', async () => {
    // Un enlace presentado como licencia ocultaría que la imagen es de un tercero.
    assert.match((await rejects(link({ origin: `'licensed'` }))) ?? '', /linked_needs_origin/);
    // Y al revés: external_link sin enlace no tiene sentido.
    assert.match(
      (await rejects(link({ source_url: 'null', storage_path: `'portadas/prueba.jpg'` }))) ?? '',
      /linked_needs_origin/,
    );
  });

  it('un enlace de portada es https', async () => {
    assert.match(
      (await rejects(link({ source_url: `'http://covers.openlibrary.org/b/isbn/9788468471525-M.jpg'` }))) ?? '',
      /linked_is_https/,
    );
  });

  it('aprobar una portada exige titular, base de uso y fecha', async () => {
    const approved = (extra: string) =>
      `insert into cover_assets (edition_id, source_url, width, height, alt_text, origin, status${extra ? ', rights_holder, usage_basis, usage_documented_on' : ''})
       values ('${EDITION}', 'https://covers.openlibrary.org/b/isbn/9788468471525-M.jpg', 300, 450, 'Portada', 'external_link', 'approved'${extra})`;
    assert.match((await rejects(approved(''))) ?? '', /approved_needs_rights/);
    assert.equal(
      await rejects(approved(`, 'Planeta Cómic', 'Enlace a covers.openlibrary.org; ver docs/COVER_RIGHTS.md', '2026-12-04'`)),
      null,
    );
  });

  it('el arte generado sigue prohibido sobre una obra real', async () => {
    let message: string | null = null;
    await isolated(db, async () => {
      await db.query(
        `insert into works (id, canonical_title, original_language, country_of_origin, catalog_state, is_fictional_demo)
         values ('10000000-0000-4000-8000-0000000000aa', 'Obra real de prueba', 'es', 'ES', 'published', false)`,
      );
      message = await failure(
        db.query(
          `insert into cover_assets (work_id, storage_path, width, height, alt_text, origin)
           values ('10000000-0000-4000-8000-0000000000aa', 'portadas/inventada.jpg', 300, 450, 'Inventada', 'ai_generated')`,
        ),
      );
    });
    assert.match(message ?? '', /asignado a una obra real/);
  });
});
