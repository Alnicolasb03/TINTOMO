// Comprueba el catálogo por la API pública, como lo haría la app: con la clave
// PUBLICABLE y sin sesión. No usa la clave secreta ni crea usuarios.
//
//   npm run catalog-check:remote   (lee .env.remote)
//   npm run catalog-check          (lee .env.local)
//
// Nunca imprime claves ni cabeceras.

const URL_BASE = need('SUPABASE_URL').replace(/\/$/, '');
const PUBLISHABLE = need('SUPABASE_PUBLISHABLE_KEY');

function need(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} en el archivo de entorno.`);
  return value;
}

function redact(text: string): string {
  return text
    .split(PUBLISHABLE)
    .join('[oculto]')
    .replace(/sb_(secret|publishable)_[A-Za-z0-9_-]{6,}/g, 'sb_$1_[oculto]')
    .replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, '[jwt oculto]');
}

const headers = { apikey: PUBLISHABLE, Authorization: `Bearer ${PUBLISHABLE}` };

let ok = 0;
let fallos = 0;

function reportar(titulo: string, bien: boolean, detalle: string): void {
  if (bien) ok += 1;
  else fallos += 1;
  process.stdout.write(`${bien ? 'OK   ' : 'FALLO'} ${titulo} — ${redact(detalle)}\n`);
}

async function get(path: string): Promise<{ status: number; body: unknown }> {
  const response = await fetch(`${URL_BASE}/rest/v1/${path}`, { headers });
  const text = await response.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* se queda como texto */
  }
  return { status: response.status, body };
}

async function write(
  method: 'POST' | 'PATCH' | 'DELETE',
  path: string,
  payload?: unknown,
): Promise<{ status: number; body: string }> {
  const response = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    method,
    headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
  });
  return { status: response.status, body: (await response.text()).slice(0, 200) };
}

async function main(): Promise<void> {
  const esRemoto = !/127\.0\.0\.1|localhost/.test(URL_BASE);
  process.stdout.write(`Catálogo por API pública en ${esRemoto ? 'un proyecto remoto' : 'Supabase local'}\n\n`);

  // 1. Las obras publicadas se ven sin sesión.
  const works = await get('works?select=id,canonical_title,catalog_state&order=canonical_title');
  const filas = Array.isArray(works.body) ? (works.body as { canonical_title: string }[]) : [];
  reportar('las obras publicadas se ven sin sesión', works.status === 200, `${works.status}, ${filas.length} obras`);
  for (const fila of filas) process.stdout.write(`       · ${fila.canonical_title}\n`);

  // 2. La cadena obra → publicación → edición → ISBN se ve entera.
  // `editions` apunta dos veces a `publishers` (editorial y sello), así que hay
  // que nombrar la clave ajena o PostgREST responde 300 por ambigüedad.
  const cadena = await get(
    'editions?select=id,format_id,publishers!editions_publisher_id_fkey(name),edition_identifiers(scheme,value),publications(title,number_label,series(title),publication_contents!publication_contents_publication_id_fkey(works(canonical_title)))',
  );
  const ediciones = Array.isArray(cadena.body) ? cadena.body.length : 0;
  reportar('la cadena hasta la edición y su ISBN se ve', cadena.status === 200 && ediciones > 0, `${cadena.status}, ${ediciones} ediciones`);

  // 3. Nada en borrador ni retirado se ve.
  const noPublicadas = filas.filter((fila) => (fila as { catalog_state?: string }).catalog_state !== 'published');
  reportar('no se ve nada sin publicar', noPublicadas.length === 0, `${noPublicadas.length} filas no publicadas visibles`);

  // 4. El catálogo es de solo lectura: sin sesión no se puede escribir.
  const inserto = await write('POST', 'works', {
    canonical_title: 'Intento de escritura anónima',
    catalog_state: 'published',
  });
  reportar('un anónimo no puede crear obras', inserto.status === 401 || inserto.status === 403, `${inserto.status}`);

  const primera = filas[0] as { id?: string } | undefined;
  if (primera?.id) {
    const cambio = await write('PATCH', `works?id=eq.${primera.id}`, { canonical_title: 'Cambiado' });
    const sinEfecto = cambio.status === 401 || cambio.status === 403 || cambio.body.trim() === '[]';
    reportar('un anónimo no puede cambiar una obra', sinEfecto, `${cambio.status}, cuerpo ${cambio.body.trim().slice(0, 40)}`);

    const borrado = await write('DELETE', `works?id=eq.${primera.id}`);
    const nada = borrado.status === 401 || borrado.status === 403 || borrado.body.trim() === '[]';
    reportar('un anónimo no puede borrar una obra', nada, `${borrado.status}, cuerpo ${borrado.body.trim().slice(0, 40)}`);
  }

  const isbn = await write('POST', 'edition_identifiers', { edition_id: null, scheme: 'isbn13', value: '9788468478876' });
  reportar('un anónimo no puede tocar los ISBN', isbn.status === 401 || isbn.status === 403, `${isbn.status}`);

  // 5. Los datos de personas siguen cerrados.
  const perfiles = await get('profiles?select=id');
  const lecturas = await get('reading_logs?select=id');
  const perfilesVisibles = Array.isArray(perfiles.body) ? perfiles.body.length : -1;
  const lecturasVisibles = Array.isArray(lecturas.body) ? lecturas.body.length : -1;
  reportar('sin sesión no se ve ningún perfil', perfilesVisibles === 0, `${perfiles.status}, ${perfilesVisibles} filas`);
  reportar('sin sesión no se ve ninguna lectura', lecturasVisibles === 0, `${lecturas.status}, ${lecturasVisibles} filas`);

  // 6. La obra sigue intacta después de los intentos.
  const despues = await get('works?select=id,canonical_title&order=canonical_title');
  const iguales = Array.isArray(despues.body) && despues.body.length === filas.length;
  reportar('el catálogo sigue igual tras los intentos', iguales, `${(despues.body as unknown[]).length} obras`);

  process.stdout.write(`\n${ok} OK, ${fallos} fallos\n`);
  if (fallos > 0) process.exitCode = 1;
}

await main();
