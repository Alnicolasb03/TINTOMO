// Verificación de permisos a través de la API de Supabase (Auth + PostgREST), como lo haría la app.
// Uso: npm run api-check, con SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY y SUPABASE_SECRET_KEY en .env.local.
// Por defecto solo admite un stack local (127.0.0.1 o localhost). Un proyecto remoto exige
// API_CHECK_REMOTE_REF igual a su referencia y API_CHECK_ALLOW_REMOTE=tintomo-dev: se usa solo con aprobación.
// La clave secreta sirve aquí para crear y borrar los dos usuarios de prueba; nunca va en la app.

import { randomUUID } from 'node:crypto';

const URL_BASE = need('SUPABASE_URL').replace(/\/$/, '');
const PUBLISHABLE = need('SUPABASE_PUBLISHABLE_KEY');
const SECRET = need('SUPABASE_SECRET_KEY');

function need(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} en el archivo de entorno (.env.local para local, .env.remote para tintomo-dev).`);
  return value;
}

/** Nada de lo que imprime el verificador puede contener una clave, un token ni una cabecera de autenticación. */
const tokens = new Set<string>();
function redact(text: string): string {
  let out = text;
  for (const value of [SECRET, PUBLISHABLE, ...tokens]) if (value.length >= 8) out = out.split(value).join('[oculto]');
  return out
    .replace(/sb_(secret|publishable)_[A-Za-z0-9_-]{6,}/g, 'sb_$1_[oculto]')
    .replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, '[jwt oculto]')
    .replace(/(authorization|apikey)\s*[:=]\s*\S+/gi, '$1: [oculto]');
}

/** Freno: local siempre; remoto solo si se nombra el proyecto exacto y se autoriza a propósito. */
function assertTarget(): string {
  const host = new URL(URL_BASE).hostname;
  if (host === '127.0.0.1' || host === 'localhost') return 'local';
  const ref = process.env.API_CHECK_REMOTE_REF;
  if (process.env.API_CHECK_ALLOW_REMOTE !== 'tintomo-dev' || !ref || host !== `${ref}.supabase.co`) {
    throw new Error(`Destino ${host} rechazado: solo local, salvo API_CHECK_ALLOW_REMOTE=tintomo-dev y API_CHECK_REMOTE_REF=<ref>.`);
  }
  if (SECRET.startsWith('sb_secret_') === false && SECRET.startsWith('eyJ') === false) throw new Error('Clave secreta con formato desconocido.');
  return `remoto ${ref}`;
}

type Outcome = 'ok' | 'privilegio' | 'rls' | 'filtrado' | 'sesion' | 'restriccion' | 'no_expuesto' | 'otro';
interface Reply { status: number; outcome: Outcome; rows: unknown[]; code: string; message: string }

/** Clasifica una respuesta: el código 42501 sirve para privilegios y RLS; el mensaje los distingue. */
function classify(status: number, body: unknown, method: string): Reply {
  const err = (body && typeof body === 'object' && !Array.isArray(body) ? body : {}) as { code?: string; message?: string };
  const code = err.code ?? '';
  const message = err.message ?? '';
  const rows = Array.isArray(body) ? body : [];
  let outcome: Outcome = 'otro';
  if (status >= 200 && status < 300) {
    outcome = method !== 'POST' && method !== 'RPC' && rows.length === 0 ? 'filtrado' : 'ok';
    if (method === 'RPC') outcome = 'ok';
  } else if (code === '42501' && /row-level security/i.test(message)) outcome = 'rls';
  else if (code === '42501') outcome = 'privilegio';
  else if (status === 401 || /^PGRST30/.test(code) || /jwt|api key|apikey/i.test(message)) outcome = 'sesion';
  else if (/^23/.test(code)) outcome = 'restriccion';
  else if (code === 'PGRST202' || code === 'PGRST106' || code === 'PGRST205' || status === 404) outcome = 'no_expuesto';
  return { status, outcome, rows, code, message };
}

function headers(token: string | null, apikey = PUBLISHABLE, extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { apikey, 'Content-Type': 'application/json', ...extra };
  if (token) h.Authorization = `Bearer ${token}`;
  else if (apikey.startsWith('eyJ')) h.Authorization = `Bearer ${apikey}`;
  return h;
}

async function rest(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, token: string | null, body?: unknown, extra: Record<string, string> = {}): Promise<Reply> {
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    method,
    headers: headers(token, PUBLISHABLE, { Prefer: 'return=representation', ...extra }),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await res.text();
  return classify(res.status, text ? JSON.parse(text) : [], method);
}

async function rpc(name: string, token: string | null, args: unknown): Promise<Reply> {
  const res = await fetch(`${URL_BASE}/rest/v1/rpc/${name}`, { method: 'POST', headers: headers(token), body: JSON.stringify(args) });
  const text = await res.text();
  return classify(res.status, text ? JSON.parse(text) : null, 'RPC');
}

async function admin(method: 'POST' | 'DELETE', path: string, body?: unknown): Promise<{ id?: string }> {
  const res = await fetch(`${URL_BASE}/auth/v1/admin/${path}`, {
    method,
    headers: { apikey: SECRET, Authorization: `Bearer ${SECRET}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!res.ok) throw new Error(`Auth admin ${method} ${path}: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return text ? (JSON.parse(text) as { id?: string }) : {};
}

async function signIn(email: string, password: string): Promise<string> {
  const res = await fetch(`${URL_BASE}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: PUBLISHABLE, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error(`No se pudo iniciar sesión con ${email}: ${res.status}`);
  tokens.add(json.access_token);
  return json.access_token;
}

const results: string[] = [];
let failures = 0;
function expect(name: string, reply: Reply, wanted: Outcome | Outcome[], rowCount?: number): void {
  const list = Array.isArray(wanted) ? wanted : [wanted];
  const ok = list.includes(reply.outcome) && (rowCount === undefined || reply.rows.length === rowCount);
  if (!ok) failures++;
  const detail = `${reply.status} ${reply.outcome}${reply.code ? ` ${reply.code}` : ''}${rowCount === undefined ? '' : `, ${reply.rows.length} filas`}`;
  results.push(`${ok ? 'OK   ' : 'FALLO'} ${name} — esperado ${list.join('|')}${rowCount === undefined ? '' : ` y ${rowCount} filas`}; obtenido ${detail}${ok || !reply.message ? '' : ` (${reply.message})`}`);
}
function skip(name: string, why: string): void {
  results.push(`OMITIDA ${name} — ${why}`);
}

async function main(): Promise<void> {
  const target = assertTarget();
  const run = randomUUID().slice(0, 8);
  const password = `${randomUUID()}Aa1!`;
  const emails = { a: `api-a-${run}@demo.invalid`, b: `api-b-${run}@demo.invalid` };
  const ids: string[] = [];
  console.log(redact(`Destino: ${target} · ejecución ${run}`));

  try {
    for (const email of [emails.a, emails.b]) {
      const user = await admin('POST', 'users', { email, password, email_confirm: true });
      if (!user.id) throw new Error('Auth no devolvió el id del usuario');
      ids.push(user.id);
    }
    const [idA, idB] = ids as [string, string];
    const a = await signIn(emails.a, password);
    const b = await signIn(emails.b, password);

    // ─── Sesiones y claves inválidas ───
    const forged = `${Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify({ sub: idA, role: 'authenticated', exp: 4102444800 })).toString('base64url')}.firma-falsa`;
    expect('token falsificado con el id de A', await rest('GET', 'lists?select=id', forged), 'sesion');
    expect('token sin formato JWT', await rest('GET', 'lists?select=id', 'no-es-un-token'), 'sesion');

    // ─── Perfiles ───
    expect('A crea el perfil de B (suplantación)', await rest('POST', 'profiles', a, { id: idB, handle: `x_${run}`, display_name: 'X' }), 'rls');
    expect('A crea su perfil', await rest('POST', 'profiles', a, { id: idA, handle: `api_a_${run}`, display_name: 'A' }), 'ok');
    expect('B crea su perfil', await rest('POST', 'profiles', b, { id: idB, handle: `api_b_${run}`, display_name: 'B' }), 'ok');
    expect('anónimo crea un perfil', await rest('POST', 'profiles', null, { id: idA, handle: `y_${run}`, display_name: 'Y' }), 'privilegio');
    expect('A cambia su fecha de alta (columna sin permiso)', await rest('PATCH', `profiles?id=eq.${idA}`, a, { created_at: '2000-01-01T00:00:00Z' }), 'privilegio');
    expect('B edita el perfil de A', await rest('PATCH', `profiles?id=eq.${idA}`, b, { bio: 'intruso' }), 'filtrado', 0);
    expect('anónimo ve el perfil público de A', await rest('GET', `profiles?id=eq.${idA}&select=id`, null), 'ok', 1);
    expect('anónimo obtiene los recuentos de A (perfil público)', await rpc('follow_counts', null, { profile_id: idA }), 'ok', 1);

    // ─── Listas: no necesitan catálogo ───
    const pub = await rest('POST', 'lists', a, { owner_id: idA, title: 'Pública', visibility: 'public' });
    const priv = await rest('POST', 'lists', a, { owner_id: idA, title: 'Privada', visibility: 'private' });
    const fol = await rest('POST', 'lists', a, { owner_id: idA, title: 'Seguidores', visibility: 'followers' });
    expect('A crea lista pública', pub, 'ok'); expect('A crea lista privada', priv, 'ok'); expect('A crea lista de seguidores', fol, 'ok');
    const privId = (priv.rows[0] as { id?: string } | undefined)?.id ?? '00000000-0000-0000-0000-000000000000';
    expect('A ve sus tres listas', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, a), 'ok', 3);
    expect('B ve solo la pública de A', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, b), 'ok', 1);
    expect('anónimo ve solo la pública de A', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, null), 'ok', 1);
    expect('B edita la lista privada de A', await rest('PATCH', `lists?id=eq.${privId}`, b, { title: 'intruso' }), 'filtrado', 0);
    expect('B borra la lista privada de A', await rest('DELETE', `lists?id=eq.${privId}`, b), 'filtrado', 0);
    expect('B crea una lista a nombre de A', await rest('POST', 'lists', b, { owner_id: idA, title: 'Suplantada' }), 'rls');
    expect('anónimo crea una lista', await rest('POST', 'lists', null, { owner_id: idA, title: 'Anónima' }), 'privilegio');

    // Claves de API inválidas. La pasarela Kong del stack local no valida apikey (lleva un «TODO: validate apikey»):
    // reenvía la petición sin JWT y PostgREST la atiende como anon. En local se comprueba que eso no da más que
    // lo anónimo; en la nube la plataforma debe rechazarla con 401.
    const raw = async (h: Record<string, string>): Promise<Reply> => {
      const res = await fetch(`${URL_BASE}/rest/v1/lists?id=eq.${privId}&select=id`, { headers: h });
      return classify(res.status, await res.json().catch(() => ({})), 'GET');
    };
    if (target === 'local') {
      skip('clave de API inventada rechazada', 'la pasarela local no valida apikey; pendiente de comprobar en la nube');
      expect('clave inventada: solo lo anónimo (pasarela local)', await raw({ apikey: 'sb_publishable_inventada' }), 'filtrado', 0);
      expect('sin clave de API: solo lo anónimo (pasarela local)', await raw({}), 'filtrado', 0);
    } else {
      expect('clave de API inventada', await raw({ apikey: 'sb_publishable_inventada' }), 'sesion');
      expect('sin clave de API', await raw({}), 'sesion');
    }
    expect('clave secreta ve la lista privada (salta RLS: nunca en la app)', await rest('GET', `lists?id=eq.${privId}&select=id`, SECRET.startsWith('eyJ') ? SECRET : null, undefined, SECRET.startsWith('eyJ') ? {} : { apikey: SECRET }), 'ok', 1);

    // ─── Perfil privado y seguidores autorizados ───
    expect('A hace privado su perfil', await rest('PATCH', `profiles?id=eq.${idA}`, a, { is_public: false }), 'ok', 1);
    expect('anónimo ya no ve el perfil de A', await rest('GET', `profiles?id=eq.${idA}&select=id`, null), 'filtrado', 0);
    expect('anónimo ya no ve la lista pública de A', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, null), 'filtrado', 0);
    expect('B (sin autorizar) no ve listas de A', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, b), 'filtrado', 0);
    expect('B se sigue con autorización ya concedida', await rest('POST', 'follows', b, { follower_id: idB, followee_id: idA, approved_for_restricted: true }), 'rls');
    expect('B sigue a A', await rest('POST', 'follows', b, { follower_id: idB, followee_id: idA }), 'ok');
    expect('B se autoriza a sí mismo', await rest('PATCH', `follows?follower_id=eq.${idB}&followee_id=eq.${idA}`, b, { approved_for_restricted: true }), 'filtrado', 0);
    expect('B sin autorizar sigue sin ver listas', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, b), 'filtrado', 0);
    expect('A autoriza a B', await rest('PATCH', `follows?follower_id=eq.${idB}&followee_id=eq.${idA}`, a, { approved_for_restricted: true }), 'ok', 1);
    expect('B autorizado obtiene los recuentos de A (perfil privado)', await rpc('follow_counts', b, { profile_id: idA }), 'ok', 1);
    expect('A obtiene los recuentos de su perfil privado', await rpc('follow_counts', a, { profile_id: idA }), 'ok', 1);
    expect('B autorizado ve la pública y la de seguidores', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, b), 'ok', 2);
    expect('anónimo no obtiene recuentos de A (perfil privado)', await rpc('follow_counts', null, { profile_id: idA }), 'ok', 0);

    // ─── Lecturas, colección y deseos: necesitan una obra y una edición publicadas ───
    const work = (await rest('GET', 'works?select=id&limit=1', null)).rows[0] as { id?: string } | undefined;
    const edition = (await rest('GET', 'editions?select=id&limit=1', null)).rows[0] as { id?: string } | undefined;
    if (!work?.id || !edition?.id) {
      skip('lecturas, colección, deseos y favoritos', 'no hay obra ni edición publicadas (base sin seed)');
    } else {
      const log = await rest('POST', 'reading_logs', a, { user_id: idA, work_id: work.id, status: 'reading', visibility: 'private' });
      expect('A registra una lectura privada', log, 'ok');
      const logId = (log.rows[0] as { id?: string } | undefined)?.id ?? '';
      expect('B autorizado no ve la lectura privada', await rest('GET', `reading_logs?id=eq.${logId}&select=id`, b), 'filtrado', 0);
      expect('B edita la lectura de A', await rest('PATCH', `reading_logs?id=eq.${logId}`, b, { status: 'finished' }), 'filtrado', 0);
      expect('B registra una lectura a nombre de A', await rest('POST', 'reading_logs', b, { user_id: idA, work_id: work.id, status: 'pending', read_number: 2 }), 'rls');
      expect('A registra un deseo privado', await rest('POST', 'wishlist_entries', a, { user_id: idA, work_id: work.id }), 'ok');
      expect('B no ve los deseos de A', await rest('GET', `wishlist_entries?user_id=eq.${idA}&select=id`, b), 'filtrado', 0);
      const copy = await rest('POST', 'copies', a, { user_id: idA, edition_id: edition.id, medium: 'physical' });
      expect('A añade un ejemplar', copy, 'ok');
      const copyId = (copy.rows[0] as { id?: string } | undefined)?.id ?? '';
      expect('A anota su ejemplar', await rest('POST', 'copy_notes', a, { copy_id: copyId, user_id: idA, note: 'privada' }), 'ok');
      expect('B no ve la colección privada de A', await rest('GET', `copies?user_id=eq.${idA}&select=id`, b), 'filtrado', 0);
      expect('A comparte su colección', await rest('PATCH', `profiles?id=eq.${idA}`, a, { collection_visibility: 'followers' }), 'ok', 1);
      expect('B autorizado ve el ejemplar', await rest('GET', `copies?user_id=eq.${idA}&select=id`, b), 'ok', 1);
      expect('B no ve la nota del ejemplar', await rest('GET', `copy_notes?copy_id=eq.${copyId}&select=note`, b), 'filtrado', 0);
      expect('anónimo no puede llamar a set_favorite_works', await rpc('set_favorite_works', null, { work_ids: [work.id] }), 'privilegio');
      expect('A pone seis favoritos', await rpc('set_favorite_works', a, { work_ids: Array.from({ length: 6 }, () => randomUUID()) }), 'restriccion');
      expect('A pone un favorito', await rpc('set_favorite_works', a, { work_ids: [work.id] }), 'ok');
    }

    // ─── Catálogo, vistas y esquemas no expuestos ───
    expect('usuario con sesión escribe en el catálogo', await rest('POST', 'works', a, { canonical_title: 'Intrusa' }), 'privilegio');
    const calendar = await rest('GET', 'release_calendar?select=edition_id', null);
    const visible = new Set((await rest('GET', 'editions?select=id', null)).rows.map((r) => (r as { id: string }).id));
    const leaked = calendar.rows.filter((r) => !visible.has((r as { edition_id: string }).edition_id));
    expect(`release_calendar no muestra ediciones ocultas (${leaked.length} filtradas de más)`, { ...calendar, rows: leaked }, ['ok', 'filtrado'], 0);
    expect('esquema private no expuesto por la API', await rest('GET', 'can_view', a, undefined, { 'Accept-Profile': 'private' }), 'no_expuesto');
    expect('función private.can_view no invocable', await rpc('can_view', a, { owner_id: idA, level: 'public' }), 'no_expuesto');
    expect('función private.follow_counts_for no invocable', await rpc('follow_counts_for', null, { profile_id: idA }), 'no_expuesto');

    // ─── Bloqueo ───
    expect('A bloquea a B', await rest('POST', 'blocks', a, { blocker_id: idA, blocked_id: idB }), 'ok');
    expect('el bloqueo borra el seguimiento', await rest('GET', `follows?follower_id=eq.${idB}&select=followee_id`, b), 'filtrado', 0);
    expect('B bloqueado no ve el perfil de A', await rest('GET', `profiles?id=eq.${idA}&select=id`, b), 'filtrado', 0);
    expect('B bloqueado no ve listas de A', await rest('GET', `lists?owner_id=eq.${idA}&select=id`, b), 'filtrado', 0);
    expect('B bloqueado no obtiene recuentos de A', await rpc('follow_counts', b, { profile_id: idA }), 'ok', 0);
    expect('B no puede seguir a quien le bloquea', await rest('POST', 'follows', b, { follower_id: idB, followee_id: idA }), 'rls');
  } finally {
    for (const id of ids) await admin('DELETE', `users/${id}`).catch((e: Error) => results.push(`AVISO no se borró el usuario ${id}: ${e.message}`));
  }

  console.log(redact(results.join('\n')));
  console.log(`\n${results.filter((r) => r.startsWith('OK')).length} OK · ${failures} FALLO · ${results.filter((r) => r.startsWith('OMITIDA')).length} omitidas`);
  process.exitCode = failures ? 1 : 0;
}

try {
  await main();
} catch (error) {
  console.error(redact(`Error: ${(error as Error).message}`));
  process.exitCode = 1;
}
