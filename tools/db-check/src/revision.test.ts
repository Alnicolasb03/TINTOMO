import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import type { PGlite } from '@electric-sql/pglite';

import { anon, as, createDb, failure, isolated, MIGRATIONS_DIR, service, user, USERS, WORKS } from './harness.ts';

/** Pruebas de DATA-01R: lo que cambia la migración 0900. */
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
const logOf = async (who: string, work: string) =>
  (await db.query<{ id: string }>(`select id from reading_logs where user_id = $1 and work_id = $2`, [who, work])).rows[0]!.id;

describe('diario de lectura', () => {
  it('una lectura tiene eventos con fecha propia y una relectura es otro registro', async () => {
    await isolated(db, async () => {
      const log = await logOf(USERS.ines, WORKS.cartografa);
      await as(db, ines, `insert into reading_events (reading_log_id, user_id, kind, occurred_on) values ($1, $2, 'started', '2026-01-02'), ($1, $2, 'finished', '2026-02-10')`, [log, USERS.ines]);
      await as(db, ines, `insert into reading_logs (user_id, work_id, status, read_number, started_on) values ($1, $2, 'reading', 2, '2026-10-01')`, [USERS.ines, WORKS.cartografa]);
      const rows = await as<{ read_number: number }>(db, ines, `select read_number from reading_logs where user_id = $1 and work_id = $2 order by read_number`, [USERS.ines, WORKS.cartografa]);
      assert.deepEqual(rows.map((row) => row.read_number), [1, 2]);
      // La relectura no obliga a otra reseña: sigue habiendo como mucho una por obra.
      const reviews = await as(db, ines, `select id from reviews where author_id = $1 and work_id = $2`, [USERS.ines, WORKS.cartografa]);
      assert.equal(reviews.length, 0);
    });
  });

  it('los eventos siguen la visibilidad de su lectura y nadie los escribe en lectura ajena', async () => {
    await isolated(db, async () => {
      const publicLog = await logOf(USERS.ines, WORKS.cartografa);
      const privateLog = await logOf(USERS.ines, WORKS.kofu);
      await db.query(`insert into reading_events (reading_log_id, user_id, kind) values ($1, $3, 'finished'), ($2, $3, 'progress')`, [publicLog, privateLog, USERS.ines]);
      assert.equal((await as(db, bruno, `select id from reading_events`)).length, 1, 'Bruno solo ve el evento de la lectura pública');
      assert.equal((await as(db, anon, `select id from reading_events`)).length, 1);
      const forged = await failure(as(db, bruno, `insert into reading_events (reading_log_id, user_id, kind) values ($1, $2, 'finished')`, [privateLog, USERS.bruno]));
      assert.match(forged ?? '', /el evento debe ser de quien registra la lectura/);
    });
  });

  // Las dos barreras se prueban por separado: cada prueba deja pasar la otra a propósito.
  it('disparador por sí solo: rechaza un autor distinto del de la lectura aunque se salte RLS', async () => {
    await isolated(db, async () => {
      const log = await logOf(USERS.ines, WORKS.kofu);
      // service_role se salta RLS: si se rechaza, solo puede ser el disparador.
      const message = await failure(as(db, service, `insert into reading_events (reading_log_id, user_id, kind) values ($1, $2, 'finished')`, [log, USERS.bruno]));
      assert.match(message ?? '', /el evento debe ser de quien registra la lectura/);
      assert.doesNotMatch(message ?? '', /row-level security/);
    });
  });

  it('RLS por sí sola: rechaza escribir a nombre de otra persona aunque el disparador lo acepte', async () => {
    await isolated(db, async () => {
      // Lectura pública de Inés: Bruno la ve, así que el disparador encuentra lectura y autora y no se opone.
      const publicLog = await logOf(USERS.ines, WORKS.cartografa);
      const message = await failure(as(db, bruno, `insert into reading_events (reading_log_id, user_id, kind) values ($1, $2, 'finished')`, [publicLog, USERS.ines]));
      assert.match(message ?? '', /row-level security/);
      assert.doesNotMatch(message ?? '', /debe ser de quien registra/);
    });
  });

  it('notas de ejemplar: disparador y RLS, cada uno por separado', async () => {
    await isolated(db, async () => {
      const copy = '80000000-0000-4000-8000-000000000002'; // ejemplar de Inés, colección pública
      const trigger = await failure(as(db, service, `insert into copy_notes (copy_id, user_id, note) values ($1, $2, 'x')`, [copy, USERS.bruno]));
      assert.match(trigger ?? '', /la nota debe ser de quien posee el ejemplar/);
      assert.doesNotMatch(trigger ?? '', /row-level security/);
      // Bruno ve el ejemplar (colección pública): el disparador acepta autora y ejemplar; frena RLS.
      const rls = await failure(as(db, bruno, `insert into copy_notes (copy_id, user_id, note) values ($1, $2, 'x')`, [copy, USERS.ines]));
      assert.match(rls ?? '', /row-level security/);
      assert.doesNotMatch(rls ?? '', /debe ser de quien posee/);
    });
  });

  it('con una lectura privada ajena, el primero en frenar es el disparador, porque RLS le oculta la lectura', async () => {
    await isolated(db, async () => {
      const privateLog = await logOf(USERS.ines, WORKS.kofu);
      const message = await failure(as(db, bruno, `insert into reading_events (reading_log_id, user_id, kind) values ($1, $2, 'finished')`, [privateLog, USERS.ines]));
      assert.match(message ?? '', /debe ser de quien registra/);
    });
  });
});

describe('reseñas', () => {
  it('editar una reseña guarda la versión anterior, visible solo para su autoría', async () => {
    await isolated(db, async () => {
      const id = '90000000-0000-4000-8000-000000000001';
      await as(db, bruno, `update reviews set body = 'Versión nueva', rating = 4.5 where id = $1`, [id]);
      const history = await as<{ body: string; rating: string }>(db, bruno, `select body, rating from review_revisions where review_id = $1`, [id]);
      assert.deepEqual(history, [{ body: 'Reseña ficticia pública.', rating: '5.0' }]);
      assert.equal((await as(db, ines, `select id from review_revisions`)).length, 0);
      assert.equal((await as(db, anon, `select 1 from reviews where id = $1 and body = 'Versión nueva'`, [id])).length, 1);
    });
  });

  it('una reseña no cambia de obra ni de autoría', async () => {
    const message = await failure((async () => {
      await isolated(db, async () => {
        await as(db, bruno, `update reviews set work_id = $1 where id = '90000000-0000-4000-8000-000000000001'`, [WORKS.kofu]);
      });
    })());
    assert.match(message ?? '', /no cambia de autoría ni de obra/);
  });

  it('una actualización denegada por RLS no da error, pero no cambia nada', async () => {
    await isolated(db, async () => {
      const affected = await as(db, bruno, `update reviews set body = 'cambiada' where id = '90000000-0000-4000-8000-000000000003' returning id`);
      assert.equal(affected.length, 0);
      const [row] = await as<{ body: string | null }>(db, service, `select body from reviews where id = '90000000-0000-4000-8000-000000000003'`);
      assert.equal(row!.body, null);
      const deleted = await as(db, bruno, `delete from reading_logs where user_id = $1 returning id`, [USERS.ines]);
      assert.equal(deleted.length, 0);
      const [count] = await as<{ n: number }>(db, service, `select count(*)::int n from reading_logs where user_id = $1`, [USERS.ines]);
      assert.equal(count!.n, 5);
    });
  });
});

describe('favoritos', () => {
  it('se pueden intercambiar posiciones en una sola sentencia', async () => {
    await isolated(db, async () => {
      await as(db, ines, `update favorite_works set position = case position when 1 then 2 else 1 end where user_id = $1`, [USERS.ines]);
      const rows = await as<{ work_id: string }>(db, ines, `select work_id from favorite_works where user_id = $1 order by position`, [USERS.ines]);
      assert.deepEqual(rows.map((row) => row.work_id), [WORKS.kofu, WORKS.cartografa]);
    });
  });

  it('set_favorite_works sustituye en bloque, rechaza repetidos y exige sesión', async () => {
    await isolated(db, async () => {
      await as(db, ines, `select set_favorite_works($1::uuid[])`, [[WORKS.faro, WORKS.mareas, WORKS.kofu]]);
      const rows = await as<{ work_id: string }>(db, ines, `select work_id from favorite_works where user_id = $1 order by position`, [USERS.ines]);
      assert.deepEqual(rows.map((row) => row.work_id), [WORKS.faro, WORKS.mareas, WORKS.kofu]);
      assert.match((await failure(as(db, ines, `select set_favorite_works($1::uuid[])`, [[WORKS.faro, WORKS.faro]]))) ?? '', /repetidos/);
      assert.match((await failure(as(db, anon, `select set_favorite_works($1::uuid[])`, [[WORKS.faro]]))) ?? '', /permission denied/);
      // Solo toca los favoritos de la sesión.
      const [others] = await as<{ n: number }>(db, service, `select count(*)::int n from favorite_works where user_id <> $1`, [USERS.ines]);
      assert.equal(others!.n, 0);
    });
  });

  it('seis favoritos se rechazan aunque se inserten uno a uno', async () => {
    const message = await failure((async () => {
      await isolated(db, async () => {
        for (const [index, work] of [WORKS.mareas, WORKS.faro, WORKS.jardin, WORKS.herbario].entries()) {
          await as(db, ines, `insert into favorite_works (user_id, work_id, position) values ($1, $2, $3)`, [USERS.ines, work, index + 3]);
        }
      });
    })());
    assert.match(message ?? '', /position_check/);
  });
});

describe('perfiles privados', () => {
  it('lo público de un perfil privado solo lo ven sus seguidores autorizados', async () => {
    await isolated(db, async () => {
      await as(db, leo, `update profiles set is_public = false where id = $1`, [USERS.leo]);
      await db.query(`update reading_logs set visibility = 'public' where user_id = $1`, [USERS.leo]);
      assert.equal((await as(db, ines, `select id from reading_logs where user_id = $1`, [USERS.leo])).length, 1, 'Inés está autorizada');
      assert.equal((await as(db, bruno, `select id from reading_logs where user_id = $1`, [USERS.leo])).length, 0);
      assert.equal((await as(db, anon, `select id from profiles where id = $1`, [USERS.leo])).length, 0);
      assert.equal((await as(db, bruno, `select id from profiles where id = $1`, [USERS.leo])).length, 1, 'con sesión se ve la identidad para poder seguir');
      assert.equal((await as(db, bruno, `select * from follow_counts($1)`, [USERS.leo])).length, 0);
      assert.equal((await as(db, ines, `select * from follow_counts($1)`, [USERS.leo])).length, 1);
    });
  });
});

describe('novedades', () => {
  it('distingue fecha estimada, anunciada y confirmada, y la cancelación', async () => {
    const edition = '60000000-0000-4000-8000-000000000011';
    const attempt = async (sql: string) => {
      let message: string | null = null;
      await isolated(db, async () => {
        message = await failure(db.query(sql, [edition]));
      });
      return message as string | null;
    };
    assert.match((await attempt(`update editions set expected_status = null where id = $1`)) ?? '', /expected_needs_status/);
    assert.equal(await attempt(`update editions set expected_status = 'confirmed' where id = $1`), null);
    assert.match((await attempt(`update editions set cancelled_on = '2027-01-01' where id = $1`)) ?? '', /cancelled_on_only_when_cancelled/);
    assert.equal(await attempt(`update editions set release_status = 'cancelled', cancelled_on = '2027-01-01' where id = $1`), null);
    const [row] = (await db.query<{ name: string }>(
      `select p.name from release_announcements a join publishers p on p.id = a.publisher_id where a.edition_id = $1`, [edition],
    )).rows;
    assert.equal(row!.name, 'Sello Trama (ficticio)');
  });
});

describe('recopilatorios', () => {
  it('un integral puede indicar qué números recoge', async () => {
    await isolated(db, async () => {
      await db.query(`insert into publications (id, kind_id, title, catalog_state) values ('50000000-0000-4000-8000-0000000000a1', 'integral', 'Integral (prueba)', 'published')`);
      await db.query(
        `insert into publication_contents (publication_id, work_id, position, source_publication_id)
         values ('50000000-0000-4000-8000-0000000000a1', $1, 1, '50000000-0000-4000-8000-000000000002')`,
        [WORKS.mareas],
      );
      const message = await failure(db.query(
        `insert into publication_contents (publication_id, work_id, position, source_publication_id)
         values ('50000000-0000-4000-8000-0000000000a1', $1, 2, '50000000-0000-4000-8000-0000000000a1')`,
        [WORKS.mareas],
      ));
      assert.match(message ?? '', /contents_source_not_self/);
    });
  });
});

describe('cuentas y datos de demostración', () => {
  it('al borrar una cuenta también desaparecen su diario y su historial de reseñas', async () => {
    await isolated(db, async () => {
      await as(db, bruno, `update reviews set body = 'otra' where id = '90000000-0000-4000-8000-000000000001'`);
      await db.query(`delete from auth.users where id = $1`, [USERS.bruno]);
      const [row] = (await db.query<{ revisions: number; reviews: number; follows: number }>(
        `select (select count(*)::int from review_revisions where author_id = $1) revisions,
                (select count(*)::int from reviews where author_id = $1) reviews,
                (select count(*)::int from follows where $1 in (follower_id, followee_id)) follows`,
        [USERS.bruno],
      )).rows;
      assert.deepEqual(row, { revisions: 0, reviews: 0, follows: 0 });
    });
  });

  it('seed.sql se niega a ejecutarse si hay cuentas que no son de la demo', async () => {
    const fresh = await createDb({ seed: false });
    await fresh.query(`insert into auth.users (email) values ('persona@real.example')`);
    const seed = readFileSync(join(MIGRATIONS_DIR, '..', 'seed.sql'), 'utf8');
    const message = await failure(fresh.exec(seed));
    assert.match(message ?? '', /seed\.sql es de demostración/);
    const [row] = (await fresh.query<{ n: number }>(`select count(*)::int n from works`)).rows;
    assert.equal(row!.n, 0, 'no ha insertado nada');
    await fresh.close();
  });
});
