import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import type { PGlite } from '@electric-sql/pglite';

import { createDb, SQL_TESTS_DIR } from './harness.ts';

/**
 * Ejecuta supabase/tests/database/*.test.sql, los mismos archivos que `supabase test db`.
 * Cada archivo hace begin … rollback, así que no altera la base entre archivos.
 */
let db: PGlite;
before(async () => {
  db = await createDb();
  // Supabase incluye extensions en el search_path por defecto.
  await db.exec('set search_path = "$user", public, extensions');
});
after(async () => {
  await db.close();
});

const files = readdirSync(SQL_TESTS_DIR).filter((name) => name.endsWith('.test.sql')).sort();

describe('pgTAP (supabase/tests/database)', () => {
  it('hay pruebas en formato Supabase', () => {
    assert.ok(files.length >= 2);
  });

  for (const file of files) {
    it(file, async () => {
      const results = await db.exec(readFileSync(join(SQL_TESTS_DIR, file), 'utf8'));
      const lines = results.flatMap((result) =>
        result.rows.flatMap((row) => Object.values(row).filter((value): value is string => typeof value === 'string')),
      );
      const plan = lines.find((line) => /^1\.\.\d+$/.test(line));
      const failures = lines.filter((line) => line.startsWith('not ok') || line.startsWith('# Looks like'));
      const passed = lines.filter((line) => line.startsWith('ok ')).length;
      assert.ok(plan, `${file}: sin plan`);
      assert.deepEqual(failures, [], `${file}:\n${lines.join('\n')}`);
      assert.equal(passed, Number(plan.slice(3)), `${file}: se esperaban ${plan}`);
    });
  }
});
