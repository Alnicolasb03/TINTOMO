import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PGlite } from '@electric-sql/pglite';
import { pgtap } from '@electric-sql/pglite-pgtap';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
export const MIGRATIONS_DIR = join(root, 'supabase', 'migrations');
const SEED = join(root, 'supabase', 'seed.sql');
export const SQL_TESTS_DIR = join(root, 'supabase', 'tests', 'database');
const SHIM = join(here, '..', 'sql', 'supabase-shim.sql');

/** Usuarios ficticios del seed. */
export const USERS = {
  ines: 'a0000000-0000-4000-8000-000000000001',
  bruno: 'a0000000-0000-4000-8000-000000000002',
  leo: 'a0000000-0000-4000-8000-000000000003',
  noa: 'a0000000-0000-4000-8000-000000000004',
  teo: 'a0000000-0000-4000-8000-000000000005',
} as const;

export const WORKS = {
  cartografa: '10000000-0000-4000-8000-000000000001',
  mareas: '10000000-0000-4000-8000-000000000002',
  kofu: '10000000-0000-4000-8000-000000000003',
  faro: '10000000-0000-4000-8000-000000000005',
  jardin: '10000000-0000-4000-8000-000000000006',
  herbario: '10000000-0000-4000-8000-000000000009',
  borrador: '10000000-0000-4000-8000-000000000099',
} as const;

export function migrationFiles(): string[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter((name) => /^\d{14}_[a-z0-9_]+\.sql$/.test(name))
    .sort();
}

/** Base nueva en memoria: imitación de Supabase, migraciones en orden y, si se pide, el seed. */
export async function createDb({ seed = true } = {}): Promise<PGlite> {
  // pgTAP se carga como en Supabase, para poder ejecutar supabase/tests con la misma base.
  const db = await PGlite.create({ extensions: { pgtap } });
  await db.exec(readFileSync(SHIM, 'utf8'));
  for (const file of migrationFiles()) {
    try {
      await db.exec(readFileSync(join(MIGRATIONS_DIR, file), 'utf8'));
    } catch (error) {
      throw new Error(`Falla la migración ${file}: ${(error as Error).message}`);
    }
  }
  if (seed) {
    try {
      await db.exec(readFileSync(SEED, 'utf8'));
    } catch (error) {
      throw new Error(`Falla el seed: ${(error as Error).message}`);
    }
  }
  return db;
}

export type Actor = { kind: 'anon' } | { kind: 'user'; id: string } | { kind: 'service' };
export const anon: Actor = { kind: 'anon' };
export const service: Actor = { kind: 'service' };
export const user = (id: string): Actor => ({ kind: 'user', id });

/**
 * Ejecuta una consulta como lo haría la API de Supabase: con el rol y el JWT de quien llama.
 * Siempre vuelve al superusuario al terminar.
 */
export async function as<T = Record<string, unknown>>(
  db: PGlite,
  actor: Actor,
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const role = actor.kind === 'anon' ? 'anon' : actor.kind === 'service' ? 'service_role' : 'authenticated';
  const claims = actor.kind === 'user' ? { sub: actor.id, role } : { role };
  // Dentro de una prueba aislada, cada llamada es como una petición: si falla, solo se deshace ella.
  const nested = transactionDepth > 0;
  if (nested) await db.exec('savepoint api_call');
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify(claims)]);
  await db.exec(`set role ${role}`);
  try {
    const rows = (await db.query<T>(sql, params)).rows;
    if (nested) await db.exec('release savepoint api_call');
    return rows;
  } catch (error) {
    if (nested) await db.exec('rollback to savepoint api_call');
    throw error;
  } finally {
    await db.exec('reset role');
    await db.query(`select set_config('request.jwt.claims', '', false)`);
  }
}

let transactionDepth = 0;

/** Ejecuta y devuelve el error de PostgreSQL, o null si no lo hubo. */
export async function failure(promise: Promise<unknown>): Promise<string | null> {
  try {
    await promise;
    return null;
  } catch (error) {
    return (error as Error).message;
  }
}

/** Aísla una prueba: todo lo que haga se deshace al final. */
export async function isolated(db: PGlite, body: () => Promise<void>): Promise<void> {
  await db.exec('begin');
  transactionDepth += 1;
  try {
    await body();
  } finally {
    transactionDepth -= 1;
    // Primero rollback: tras un error esperado la transacción está abortada y no admite más órdenes.
    await db.exec('rollback');
    await db.exec('reset role');
  }
}
