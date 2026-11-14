import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inspect, parseEnv, pistaDeClave } from './api/app-env.ts';

const LOCAL = [
  'EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321',
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ejemplodeclavepublicable',
].join('\n');

const DEV = [
  '# comentario',
  'EXPO_PUBLIC_SUPABASE_URL=https://mvaqaojtqvacdaxcahys.supabase.co',
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_otraclavedeejemplo"',
].join('\n');

test('lee las variables ignorando comentarios y comillas', () => {
  const env = parseEnv(DEV);
  assert.equal(env['EXPO_PUBLIC_SUPABASE_URL'], 'https://mvaqaojtqvacdaxcahys.supabase.co');
  assert.equal(env['EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY'], 'sb_publishable_otraclavedeejemplo');
});

test('reconoce el Supabase local y no se queja', () => {
  const info = inspect(LOCAL);
  assert.equal(info.esLocal, true);
  assert.equal(info.ref, null);
  assert.deepEqual(info.problemas, []);
});

test('reconoce tintomo-dev por su referencia', () => {
  const info = inspect(DEV);
  assert.equal(info.esLocal, false);
  assert.equal(info.ref, 'mvaqaojtqvacdaxcahys');
  assert.deepEqual(info.problemas, []);
});

test('rechaza una clave secreta', () => {
  const info = inspect(
    'EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321\nEXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_secret_nova',
  );
  assert.ok(info.problemas.some((problema) => problema.includes('SECRETA')));
});

test('avisa si apunta a otro proyecto remoto', () => {
  const info = inspect(
    'EXPO_PUBLIC_SUPABASE_URL=https://otroproyecto.supabase.co\nEXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_x',
  );
  assert.ok(info.problemas.some((problema) => problema.includes('NO es tintomo-dev')));
});

test('avisa de variables secretas o que Expo ignoraría', () => {
  const info = inspect(`${LOCAL}\nSUPABASE_SECRET_KEY=algo\nOTRA=1`);
  assert.ok(info.problemas.some((problema) => problema.includes('SUPABASE_SECRET_KEY')));
  assert.ok(info.problemas.some((problema) => problema.includes('OTRA')));
});

test('la pista de la clave no contiene la clave', () => {
  const clave = 'sb_publishable_estonoquieroverlo';
  const pista = pistaDeClave(clave);
  assert.ok(!pista.includes('estonoquieroverlo'));
  assert.ok(pista.startsWith('sb_publishable_'));
  assert.equal(pistaDeClave(''), 'vacía');
});

test('sin variables, dice que falta todo y no revienta', () => {
  const info = inspect('');
  assert.equal(info.host, '');
  assert.ok(info.problemas.some((problema) => problema.includes('falta EXPO_PUBLIC_SUPABASE_URL')));
});
