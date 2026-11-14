// Elige y comprueba a qué Supabase apunta la app, sin exponer ninguna clave.
//
//   npm run app-env            → dice a qué proyecto apunta mobile/.env.local
//   npm run app-env:usar local → copia .env.local.supabase-local  sobre .env.local
//   npm run app-env:usar dev   → copia .env.local.tintomo-dev     sobre .env.local
//
// Por qué existe: en Expo SDK 58, `.env.local` tiene prioridad sobre
// `.env.development` tanto en desarrollo como en producción, así que tener dos
// archivos cargables a la vez deja la configuración a medias. Aquí hay un solo
// archivo cargable y dos plantillas que Expo NO lee, porque ignora cualquier
// nombre distinto de .env, .env.local, .env.development* y .env.production*.

import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const MOBILE = resolve(here, '..', '..', '..', '..', 'mobile');
const ACTIVE = resolve(MOBILE, '.env.local');

/** Referencia del único proyecto remoto autorizado. Cualquier otro se rechaza. */
const PROYECTO_DEV = 'mvaqaojtqvacdaxcahys';

interface Target {
  readonly nombre: string;
  readonly archivo: string;
  readonly esperado: 'local' | 'remoto';
}

const TARGETS: Record<string, Target> = {
  local: { nombre: 'Supabase local (Docker)', archivo: '.env.local.supabase-local', esperado: 'local' },
  dev: { nombre: `tintomo-dev (${PROYECTO_DEV})`, archivo: '.env.local.tintomo-dev', esperado: 'remoto' },
};

export interface EnvInfo {
  readonly url: string;
  readonly host: string;
  readonly ref: string | null;
  readonly esLocal: boolean;
  /** Prefijo de la clave, para reconocerla sin mostrarla. */
  readonly pista: string;
  readonly problemas: readonly string[];
}

export function parseEnv(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/** Muestra lo justo para reconocer una clave: nunca su valor. */
export function pistaDeClave(key: string): string {
  if (key === '') return 'vacía';
  const match = key.match(/^(sb_publishable_|sb_secret_|eyJ)/);
  const tipo = match?.[1] ?? 'formato desconocido';
  return `${tipo}… (${key.length} caracteres)`;
}

export function inspect(text: string): EnvInfo {
  const env = parseEnv(text);
  const url = env['EXPO_PUBLIC_SUPABASE_URL'] ?? '';
  const key = env['EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY'] ?? '';
  const problemas: string[] = [];

  let host = '';
  try {
    host = url === '' ? '' : new URL(url).host;
  } catch {
    problemas.push(`EXPO_PUBLIC_SUPABASE_URL no es una URL válida: ${url}`);
  }
  const hostname = host.split(':')[0] ?? '';
  const esLocal = hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '10.0.2.2';
  const ref = hostname.endsWith('.supabase.co') ? (hostname.split('.')[0] ?? null) : null;

  if (url === '') problemas.push('falta EXPO_PUBLIC_SUPABASE_URL');
  if (key === '') problemas.push('falta EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  if (/^sb_secret_/.test(key)) problemas.push('¡la clave es SECRETA! No puede ir en la app: saltaría RLS');
  if (/^eyJ/.test(key)) problemas.push('la clave parece un JWT antiguo; usa la publicable (sb_publishable_…)');
  if (key !== '' && !/^sb_publishable_/.test(key) && !/^eyJ/.test(key)) {
    problemas.push('la clave no tiene el formato de una clave publicable');
  }
  if (ref !== null && ref !== PROYECTO_DEV) {
    problemas.push(`apunta a un proyecto remoto que NO es tintomo-dev: ${ref}`);
  }
  for (const name of Object.keys(env)) {
    if (/SECRET|SERVICE_ROLE/i.test(name)) problemas.push(`la variable ${name} no debe estar en mobile/`);
    if (!name.startsWith('EXPO_PUBLIC_')) problemas.push(`la variable ${name} no empieza por EXPO_PUBLIC_ y Expo la ignorará`);
  }

  return { url, host, ref, esLocal, pista: pistaDeClave(key), problemas };
}

function describe(info: EnvInfo): string {
  if (info.esLocal) return `Supabase LOCAL en ${info.host}`;
  if (info.ref === PROYECTO_DEV) return `tintomo-dev (${info.ref})`;
  if (info.ref !== null) return `proyecto remoto DESCONOCIDO: ${info.ref}`;
  return info.host === '' ? 'sin configurar: la app arranca en modo demostración' : `destino desconocido: ${info.host}`;
}

function mostrar(): number {
  if (!existsSync(ACTIVE)) {
    process.stdout.write('mobile/.env.local no existe: la app arrancaría en modo demostración.\n');
    return 0;
  }
  const info = inspect(readFileSync(ACTIVE, 'utf8'));
  process.stdout.write(`La app apunta a: ${describe(info)}\n`);
  process.stdout.write(`Clave: ${info.pista}\n`);
  if (info.problemas.length === 0) {
    process.stdout.write('Sin problemas.\n');
    return 0;
  }
  for (const problema of info.problemas) process.stdout.write(`PROBLEMA: ${problema}\n`);
  return 1;
}

function usar(nombre: string): number {
  const target = TARGETS[nombre];
  if (!target) {
    process.stdout.write(`No conozco «${nombre}». Opciones: ${Object.keys(TARGETS).join(', ')}\n`);
    return 1;
  }
  const origen = resolve(MOBILE, target.archivo);
  if (!existsSync(origen)) {
    process.stdout.write(
      `Falta mobile/${target.archivo}.\n` +
        `Créalo tú con las dos variables EXPO_PUBLIC_SUPABASE_*. Git lo ignora.\n`,
    );
    return 1;
  }
  const info = inspect(readFileSync(origen, 'utf8'));
  const grave = info.problemas.filter((p) => /SECRETA|no es tintomo-dev|no debe estar/.test(p));
  if (grave.length > 0) {
    for (const problema of grave) process.stdout.write(`PROBLEMA: ${problema}\n`);
    process.stdout.write('No se copia nada.\n');
    return 1;
  }
  if (target.esperado === 'local' && !info.esLocal) {
    process.stdout.write(`mobile/${target.archivo} no apunta a un Supabase local (${info.host}). No se copia nada.\n`);
    return 1;
  }
  if (target.esperado === 'remoto' && info.ref !== PROYECTO_DEV) {
    process.stdout.write(`mobile/${target.archivo} no apunta a tintomo-dev. No se copia nada.\n`);
    return 1;
  }
  copyFileSync(origen, ACTIVE);
  process.stdout.write(`Hecho: la app apunta ahora a ${describe(info)}\n`);
  process.stdout.write(`Clave: ${info.pista}\n`);
  process.stdout.write('Reinicia Metro con la caché limpia para que lo lea: npx expo start -c\n');
  return info.problemas.length === 0 ? 0 : 1;
}

if (process.argv[1]?.endsWith('app-env.ts')) {
  const [, , comando, valor] = process.argv;
  process.exitCode = comando === 'usar' ? usar(valor ?? '') : mostrar();
}
