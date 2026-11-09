import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import type { PGlite } from '@electric-sql/pglite';

import { anon, as, failure, isolated, service, user, USERS, WORKS, type Actor } from './harness.ts';
import { createDb } from './harness.ts';

let db: PGlite;
before(async () => {
  db = await createDb();
});
after(async () => {
  await db.close();
});

const ines = user(USERS.ines);
const bruno = user(USERS.bruno);
const leo = user(USERS.leo);
const noa = user(USERS.noa);
const teo = user(USERS.teo);

const count = async (actor: Actor, sql: string, params: unknown[] = []) =>
  (await as<{ n: number }>(db, actor, `select count(*)::int n from (${sql}) q`, params))[0]!.n;

/** Intenta una escritura dentro de una transacción que se deshace; devuelve error o filas afectadas. */
async function attempt(actor: Actor, sql: string, params: unknown[] = []): Promise<{ error: string | null; rows: number }> {
  let result = { error: null as string | null, rows: 0 };
  await isolated(db, async () => {
    try {
      const rows = await as(db, actor, sql, params);
      result = { error: null, rows: rows.length };
    } catch (error) {
      result = { error: (error as Error).message, rows: 0 };
    }
  });
  return result;
}

const denied = (outcome: { error: string | null; rows: number }) =>
  outcome.error !== null || outcome.rows === 0;

describe('catálogo', () => {
  it('anónimo y usuarios leen solo lo publicado', async () => {
    for (const actor of [anon, ines]) {
      assert.equal(await count(actor, 'select id from works'), 12);
      assert.equal(await count(actor, 'select id from works where id = $1', [WORKS.borrador]), 0);
      assert.equal(await count(actor, 'select work_id from work_titles where work_id = $1', [WORKS.borrador]), 0);
    }
    assert.equal(await count(service, 'select id from works'), 13);
  });

  it('nadie desde la app escribe en el catálogo', async () => {
    for (const actor of [anon, ines]) {
      const insert = await attempt(actor, `insert into works (canonical_title) values ('Intrusa') returning id`);
      assert.match(insert.error ?? '', /permission denied/);
      const update = await attempt(actor, `update works set canonical_title = 'X' where id = $1 returning id`, [WORKS.kofu]);
      assert.match(update.error ?? '', /permission denied/);
      const remove = await attempt(actor, `delete from taxonomy_terms returning id`);
      assert.match(remove.error ?? '', /permission denied/);
      const shortcut = await attempt(actor, `delete from catalog_shortcuts returning id`);
      assert.match(shortcut.error ?? '', /permission denied/);
      const source = await attempt(actor, `update metadata_sources set status = 'approved' returning id`);
      assert.match(source.error ?? '', /permission denied/);
    }
  });

  it('las escrituras del catálogo quedan para service_role (servidor)', async () => {
    const outcome = await attempt(service, `insert into works (canonical_title) values ('Alta administrativa') returning id`);
    assert.equal(outcome.error, null);
    assert.equal(outcome.rows, 1);
  });

  it('las portadas sin aprobar no se ven', async () => {
    await isolated(db, async () => {
      await db.query(
        `insert into cover_assets (work_id, storage_path, width, height, alt_text, origin, status)
         values ($1, 'demo.jpg', 360, 540, 'Boceto', 'ai_generated', 'prototype')`,
        [WORKS.kofu],
      );
      assert.equal((await as<{ n: number }>(db, anon, 'select count(*)::int n from cover_assets'))[0]!.n, 0);
      assert.equal((await as<{ n: number }>(db, service, 'select count(*)::int n from cover_assets'))[0]!.n, 1);
    });
  });

  it('el calendario de novedades separa Cómics y Manga y respeta lo publicado', async () => {
    const rows = await as<{ section_id: string; release_status: string; is_verified: boolean }>(
      db,
      anon,
      `select section_id, release_status, is_verified from release_calendar where release_status = 'announced'`,
    );
    assert.deepEqual(rows, [{ section_id: 'manga', release_status: 'announced', is_verified: true }]);
    await isolated(db, async () => {
      await db.query(`update editions set catalog_state = 'draft' where id = '60000000-0000-4000-8000-000000000011'`);
      const hidden = await as(db, anon, `select 1 from release_calendar where release_status = 'announced'`);
      assert.equal(hidden.length, 0);
    });
  });
});

describe('datos personales', () => {
  it('lecturas privadas: solo las ve su dueña', async () => {
    const own = await count(ines, 'select id from reading_logs where user_id = $1', [USERS.ines]);
    assert.equal(own, 5);
    // Bruno y anónimo solo ven la lectura pública de Inés.
    assert.equal(await count(bruno, 'select id from reading_logs where user_id = $1', [USERS.ines]), 1);
    assert.equal(await count(anon, 'select id from reading_logs where user_id = $1', [USERS.ines]), 1);
  });

  it('colección: privada por defecto, visible si su dueño la comparte; las notas nunca', async () => {
    // Inés comparte su colección; Leo no.
    assert.equal(await count(bruno, 'select id from copies where user_id = $1', [USERS.ines]), 2);
    assert.equal(await count(ines, 'select id from copies where user_id = $1', [USERS.leo]), 0);
    assert.equal(await count(leo, 'select id from copies where user_id = $1', [USERS.leo]), 1);
    assert.equal(await count(bruno, 'select copy_id from copy_notes'), 0);
    assert.equal(await count(anon, 'select id from copies where user_id = $1', [USERS.ines]), 2);
    const anonNotes = await attempt(anon, 'select copy_id from copy_notes');
    assert.match(anonNotes.error ?? '', /permission denied/);
    assert.equal(await count(ines, 'select copy_id from copy_notes'), 1);
  });

  it('un perfil nuevo nace con colección privada', async () => {
    await isolated(db, async () => {
      await db.query(`insert into auth.users (id) values ('a0000000-0000-4000-8000-0000000000ee')`);
      await as(db, user('a0000000-0000-4000-8000-0000000000ee'), `insert into profiles (id, handle, display_name) values ($1, 'nueva_demo', 'Nueva')`, [
        'a0000000-0000-4000-8000-0000000000ee',
      ]);
      const [row] = await as<{ collection_visibility: string }>(db, service, `select collection_visibility from profiles where handle = 'nueva_demo'`);
      assert.equal(row!.collection_visibility, 'private');
    });
  });

  it('deseos privados por defecto', async () => {
    assert.equal(await count(ines, 'select id from wishlist_entries where user_id = $1', [USERS.ines]), 2);
    assert.equal(await count(bruno, 'select id from wishlist_entries where user_id = $1', [USERS.ines]), 0);
    assert.equal(await count(anon, 'select id from wishlist_entries'), 0);
  });

  it('nadie lee ni cambia lo privado de otra persona', async () => {
    const update = await attempt(bruno, `update reading_logs set status = 'abandoned' where user_id = $1 returning id`, [USERS.ines]);
    assert.ok(denied(update), 'Bruno no actualiza lecturas de Inés');
    const remove = await attempt(bruno, `delete from copies where user_id = $1 returning id`, [USERS.ines]);
    assert.ok(denied(remove), 'Bruno no borra ejemplares de Inés aunque los vea');
    const steal = await attempt(bruno, `update copies set user_id = $1 where user_id = $2 returning id`, [USERS.bruno, USERS.ines]);
    assert.ok(denied(steal), 'Bruno no se apropia de ejemplares ajenos');
  });

  it('no se pueden crear registros en nombre de otra persona', async () => {
    for (const sql of [
      `insert into reading_logs (user_id, work_id, status) values ($1, $2, 'reading') returning id`,
      `insert into wishlist_entries (user_id, work_id) values ($1, $2) returning id`,
      `insert into reviews (author_id, work_id, rating) values ($1, $2, 1) returning id`,
      `insert into favorite_works (user_id, work_id, position) values ($1, $2, 5) returning user_id`,
    ]) {
      const outcome = await attempt(bruno, sql, [USERS.ines, WORKS.faro]);
      assert.match(outcome.error ?? '', /row-level security/, sql);
    }
    const ownLog = await attempt(bruno, `insert into reading_logs (user_id, work_id, status) values ($1, $2, 'reading') returning id`, [USERS.bruno, WORKS.faro]);
    assert.equal(ownLog.error, null);
  });

  it('un perfil solo lo edita su dueño, y nunca cambia su id', async () => {
    const other = await attempt(bruno, `update profiles set bio = 'hackeado' where id = $1 returning id`, [USERS.ines]);
    assert.ok(denied(other));
    const own = await attempt(ines, `update profiles set bio = 'nueva' where id = $1 returning id`, [USERS.ines]);
    assert.equal(own.rows, 1);
    const id = await attempt(ines, `update profiles set id = $2 where id = $1 returning id`, [USERS.ines, USERS.teo]);
    assert.match(id.error ?? '', /permission denied/);
    const impersonate = await attempt(bruno, `insert into profiles (id, handle, display_name) values ($1, 'falsa', 'Falsa') returning id`, [USERS.teo]);
    assert.match(impersonate.error ?? '', /row-level security|duplicate key/);
  });
});

describe('reseñas y listas', () => {
  it('una reseña pública se ve; una privada no', async () => {
    assert.equal(await count(anon, `select id from reviews where id = '90000000-0000-4000-8000-000000000001'`), 1);
    assert.equal(await count(bruno, `select id from reviews where id = '90000000-0000-4000-8000-000000000003'`), 0);
    assert.equal(await count(ines, `select id from reviews where id = '90000000-0000-4000-8000-000000000003'`), 1);
  });

  it('solo seguidores autorizados ven el contenido de seguidores', async () => {
    const review = `select id from reviews where id = '90000000-0000-4000-8000-000000000002'`;
    assert.equal(await count(ines, review), 1, 'Inés sigue a Leo y está autorizada');
    assert.equal(await count(noa, review), 0, 'Noa no sigue a Leo');
    assert.equal(await count(anon, review), 0);
    assert.equal(await count(ines, `select id from reading_logs where user_id = $1`, [USERS.leo]), 1);
    assert.equal(await count(bruno, `select id from reading_logs where user_id = $1`, [USERS.leo]), 0);
  });

  it('seguir no da acceso: la autorización la concede solo quien es seguido', async () => {
    const selfApprove = await attempt(teo, `insert into follows (follower_id, followee_id, approved_for_restricted) values ($1, $2, true) returning follower_id`, [
      USERS.teo,
      USERS.leo,
    ]);
    assert.match(selfApprove.error ?? '', /row-level security/);
    await isolated(db, async () => {
      await as(db, teo, `insert into follows (follower_id, followee_id) values ($1, $2)`, [USERS.teo, USERS.leo]);
      const approveOwn = await as(db, teo, `update follows set approved_for_restricted = true where follower_id = $1 returning 1`, [USERS.teo]);
      assert.equal(approveOwn.length, 0, 'quien sigue no puede autorizarse');
      const approved = await as(db, leo, `update follows set approved_for_restricted = true where follower_id = $1 and followee_id = $2 returning 1`, [
        USERS.teo,
        USERS.leo,
      ]);
      assert.equal(approved.length, 1);
      const seen = await as<{ n: number }>(db, teo, `select count(*)::int n from reviews where id = '90000000-0000-4000-8000-000000000002'`);
      assert.equal(seen[0]!.n, 1);
    });
  });

  it('quién sigue a quién solo lo ven las dos partes; los recuentos son públicos', async () => {
    assert.equal(await count(noa, `select 1 from follows where follower_id = $1`, [USERS.ines]), 0);
    assert.equal(await count(ines, `select 1 from follows where follower_id = $1`, [USERS.ines]), 2);
    const [counts] = await as<{ followers: number; following: number }>(db, anon, `select followers::int, following::int from follow_counts($1)`, [USERS.ines]);
    assert.deepEqual(counts, { followers: 2, following: 2 });
  });

  it('una lista privada y sus elementos no se ven, ni por enlace directo', async () => {
    assert.equal(await count(ines, `select id from lists where id = '91000000-0000-4000-8000-000000000002'`), 0);
    assert.equal(await count(ines, `select work_id from list_items where list_id = '91000000-0000-4000-8000-000000000002'`), 0);
    assert.equal(await count(anon, `select work_id from list_items where list_id = '91000000-0000-4000-8000-000000000001'`), 2);
    const add = await attempt(ines, `insert into list_items (list_id, work_id, position) values ('91000000-0000-4000-8000-000000000001', $1, 9) returning 1`, [WORKS.kofu]);
    assert.match(add.error ?? '', /row-level security/, 'Inés no añade obras a la lista de Bruno');
  });

  it('el bloqueo oculta en ambos sentidos', async () => {
    await isolated(db, async () => {
      await as(db, bruno, `insert into blocks (blocker_id, blocked_id) values ($1, $2)`, [USERS.bruno, USERS.ines]);
      assert.equal((await as(db, ines, `select id from reviews where author_id = $1`, [USERS.bruno])).length, 0);
      assert.equal((await as(db, ines, `select id from profiles where id = $1`, [USERS.bruno])).length, 0);
      assert.equal((await as(db, bruno, `select id from copies where user_id = $1`, [USERS.ines])).length, 0);
      const refollow = await failure(as(db, ines, `insert into follows (follower_id, followee_id) values ($1, $2)`, [USERS.ines, USERS.bruno]));
      assert.match(refollow ?? '', /row-level security/);
      assert.equal((await as(db, ines, `select blocker_id from blocks`)).length, 0, 'Inés no ve quién la bloqueó');
    });
  });
});

describe('recomendaciones', () => {
  it('cada persona ve solo sus recomendaciones y solo puede descartarlas', async () => {
    await isolated(db, async () => {
      await db.query(
        `with r as (insert into recommendations (user_id, work_id, score, algorithm_version) values ($1, $2, 0.8, 'v0') returning id)
         insert into recommendation_reasons (recommendation_id, kind, term_id)
         select r.id, 'shared_term', t.id from r, taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'`,
        [USERS.ines, WORKS.faro],
      );
      assert.equal((await as(db, ines, 'select id from recommendations')).length, 1);
      assert.equal((await as(db, ines, 'select id from recommendation_reasons')).length, 1);
      assert.equal((await as(db, bruno, 'select id from recommendations')).length, 0);
      assert.equal((await as(db, bruno, 'select id from recommendation_reasons')).length, 0);
      const forge = await failure(as(db, ines, `insert into recommendations (user_id, work_id, score, algorithm_version) values ($1, $2, 1, 'x')`, [USERS.ines, WORKS.kofu]));
      assert.match(forge ?? '', /permission denied/);
      const rescore = await failure(as(db, ines, `update recommendations set score = 99`));
      assert.match(rescore ?? '', /permission denied/);
      const dismissed = await as(db, ines, `update recommendations set dismissed_at = now() returning id`);
      assert.equal(dismissed.length, 1);
    });
  });

  it('el consentimiento empieza desactivado y es solo de cada persona', async () => {
    await isolated(db, async () => {
      await as(db, ines, `insert into recommendation_consents (user_id) values ($1)`, [USERS.ines]);
      const [row] = await as<Record<string, boolean>>(db, ines, `select use_reading_history, use_ratings, use_favorites, use_followed_activity from recommendation_consents`);
      assert.deepEqual(row, { use_reading_history: false, use_ratings: false, use_favorites: false, use_followed_activity: false });
      assert.equal((await as(db, bruno, 'select user_id from recommendation_consents')).length, 0);
      const other = await failure(as(db, bruno, `insert into recommendation_consents (user_id, use_ratings) values ($1, true)`, [USERS.ines]));
      assert.match(other ?? '', /row-level security|duplicate/);
    });
  });
});

describe('funciones', () => {
  it('las funciones security definer fijan search_path y viven fuera de la API', async () => {
    const rows = (await db.query<{ proname: string; nspname: string; config: string[] | null }>(
      `select p.proname, n.nspname, p.proconfig config from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where p.prosecdef and n.nspname in ('public', 'private')`,
    )).rows;
    assert.ok(rows.length > 5);
    for (const row of rows) {
      assert.ok(row.config?.some((setting) => setting.startsWith('search_path=')), `${row.proname} sin search_path`);
      if (row.nspname === 'public') assert.equal(row.proname, 'follow_counts');
    }
  });
});
