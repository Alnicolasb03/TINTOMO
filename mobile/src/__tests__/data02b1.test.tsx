import { fireEvent, render, screen } from '@testing-library/react-native';

import EditReadingScreen from '@/app/lecturas/[workId]';
import { AccountReadings } from '@/components/library/account-readings';
import type { Work } from '@/domain/catalog';
import type { ReadingLog } from '@/domain/library';
import { createSupabaseReadings } from '@/data/repositories/supabase';
import { classifyError, DataError } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { parseAuthLink } from '@/state/auth';

// ─── Sesión y lecturas simuladas para probar cada estado de la interfaz ───
const mockAuth = { status: 'signedIn', email: 'ana@demo.invalid', userId: 'u1', reportExpired: jest.fn() };
const mockReadings: {
  phase: string;
  error: string | null;
  logs: ReadingLog[];
  works: Map<string, Work>;
  reload: jest.Mock;
  save: jest.Mock;
  catalog: jest.Mock;
} = { phase: 'ready', error: null, logs: [], works: new Map(), reload: jest.fn(), save: jest.fn(), catalog: jest.fn() };

jest.mock('@/state/auth', () => ({
  ...jest.requireActual('@/state/auth'),
  useAuth: () => mockAuth,
}));
jest.mock('@/state/my-readings', () => ({ useMyReadings: () => mockReadings }));
// Biblioteca dice el identificador de la cuenta, no el correo: necesita el perfil.
const mockMyProfile = { profile: { handle: 'ana_lectora' } };
jest.mock('@/state/my-profile', () => ({ useMyProfile: () => mockMyProfile }));
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({ workId: 'w1' }),
}));

const WORK: Work = { id: 'w1', title: 'Obra de prueba', creators: ['Autora Ficticia'], tradition: 'manga', workFormats: [], ink: 'cyan', volumes: null, cover: null };
const LOG: ReadingLog = { id: 'r1', userId: 'u1', workId: 'w1', status: 'reading', progress: { unit: 'volumes', current: 2, total: 5 }, visibility: 'private' };
const DEMO_TITLE = 'El último tranvía de Kōfu';

const renderReadings = () =>
  render(<AccountReadings format="all" onFormatChange={jest.fn()} status="all" onStatusChange={jest.fn()} />);

beforeEach(() => {
  Object.assign(mockAuth, { status: 'signedIn' });
  Object.assign(mockReadings, { phase: 'ready', error: null, logs: [], works: new Map() });
  jest.clearAllMocks();
});

describe('errores: cada causa se distingue', () => {
  it.each([
    [{ message: 'TypeError: Network request failed' }, 'offline'],
    [{ name: 'AuthRetryableFetchError', message: 'x', status: 0 }, 'offline'],
    [{ code: '42501', message: 'new row violates row-level security policy' }, 'permission'],
    [{ code: 'PGRST301', message: 'JWT expired' }, 'expired'],
    [{ code: 'refresh_token_not_found', message: 'x' }, 'expired'],
    [{ code: '23505', message: 'duplicate key' }, 'duplicate'],
    [{ code: '23514', message: 'check' }, 'invalid'],
    [{ code: 'invalid_credentials', message: 'x' }, 'credentials'],
    [{ code: 'email_not_confirmed', message: 'x' }, 'unconfirmed'],
    [{ code: 'user_already_exists', message: 'x' }, 'exists'],
    [{ code: 'weak_password', message: 'x' }, 'weak_password'],
    [{ code: 'over_email_send_rate_limit', message: 'x', status: 429 }, 'rate_limit'],
    [{ message: '¿?' }, 'unknown'],
  ])('%j → %s', (error, kind) => {
    expect(classifyError(error).kind).toBe(kind);
  });

  it('cada causa tiene un texto para la persona', () => {
    for (const kind of ['offline', 'permission', 'expired', 'duplicate', 'invalid', 'credentials', 'unconfirmed', 'exists', 'weak_password', 'rate_limit', 'unknown'] as const) {
      expect(strings.errors[kind].length).toBeGreaterThan(10);
    }
  });
});

describe('enlaces del correo', () => {
  it('lee los tokens del fragmento', () => {
    const params = parseAuthLink('comicapp://auth/callback#access_token=a.b.c&refresh_token=r1&type=recovery&expires_in=3600');
    expect(params).toMatchObject({ access_token: 'a.b.c', refresh_token: 'r1', type: 'recovery' });
  });

  it('lee el error de la consulta', () => {
    const params = parseAuthLink('exp://127.0.0.1:8082/--/auth/callback?error=access_denied&error_description=Email+link+is+invalid+or+has+expired');
    expect(params.error_description).toBe('Email link is invalid or has expired');
  });
});

const { readdirSync, readFileSync, statSync } = jest.requireActual<{
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: string) => string;
  statSync: (path: string) => { isDirectory(): boolean };
}>('fs');
const join = (...parts: string[]) => parts.join('/');

describe('ninguna clave secreta en mobile/', () => {
  // Jest se ejecuta desde mobile/.
  const root = process.cwd();
  const skip = new Set(['node_modules', '.expo', 'dist', 'android', 'ios', '.git']);
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      if (skip.has(name)) continue;
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(tsx?|jsx?|json|cjs|mjs)$|^\.env/.test(name)) files.push(path);
    }
  };
  walk(root);

  it('ningún archivo contiene una clave sb_secret_ ni una JWT de service_role', () => {
    // La comprobación solo vale si de verdad recorre el código.
    expect(files.some((path) => path.endsWith('src/data/supabase/client.ts'))).toBe(true);
    expect(files.length).toBeGreaterThan(50);
    const leaks = files.filter((path) => /sb_secret_[A-Za-z0-9_-]{10,}|"role"\s*:\s*"service_role"/.test(readFileSync(path, 'utf8')));
    expect(leaks).toEqual([]);
  });

  it('el código no lee variables secretas ni el archivo administrativo .env.remote', () => {
    const offenders = files.filter((path) => {
      const text = readFileSync(path, 'utf8');
      return /process\.env\.[A-Z_]*SECRET|SERVICE_ROLE|\.env\.remote/.test(text) && !path.endsWith('data02b1.test.tsx');
    });
    expect(offenders).toEqual([]);
  });

  it('solo se usan EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY', () => {
    const used = new Set<string>();
    for (const path of files) for (const match of readFileSync(path, 'utf8').matchAll(/process\.env\.(EXPO_PUBLIC_SUPABASE_[A-Z_]+)/g)) used.add(match[1]!);
    expect([...used].sort()).toEqual(['EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'EXPO_PUBLIC_SUPABASE_URL']);
  });
});

describe('repositorio de lecturas con Supabase', () => {
  /** Cliente mínimo: cada consulta esperada devuelve la siguiente respuesta de la cola. */
  function fakeClient(responses: { data: unknown; error: unknown }[]) {
    const calls: string[] = [];
    const builder: Record<string, unknown> = {};
    for (const method of ['select', 'eq', 'order', 'limit', 'update', 'insert', 'in', 'delete']) {
      builder[method] = (...args: unknown[]) => {
        calls.push(`${method}(${JSON.stringify(args[0] ?? '')})`);
        return builder;
      };
    }
    builder.then = (resolve: (value: unknown) => unknown) => resolve(responses.shift());
    return {
      calls,
      client: {
        auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } }, error: null }) },
        from: () => builder,
      } as never,
    };
  }

  it('un UPDATE que RLS filtra (cero filas) no se da por guardado', async () => {
    const { client } = fakeClient([
      { data: [{ id: 'r1', read_number: 1 }], error: null },
      { data: [], error: null },
    ]);
    await expect(
      createSupabaseReadings(client).saveReadingLog({ workId: 'w1', status: 'finished', progress: null, visibility: 'private' }),
    ).rejects.toMatchObject({ kind: 'permission' });
  });

  it('un rechazo de RLS en el INSERT llega como permiso, no como éxito', async () => {
    const { client } = fakeClient([
      { data: [], error: null },
      { data: [{ id: 'u1' }], error: null },
      { data: null, error: { code: '42501', message: 'new row violates row-level security policy' } },
    ]);
    const error = await createSupabaseReadings(client)
      .saveReadingLog({ workId: 'w1', status: 'pending', progress: null, visibility: 'private' })
      .catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(DataError);
    expect((error as DataError).kind).toBe('permission');
  });

  it('guarda el progreso en las columnas del modelo y lee solo lo propio', async () => {
    const row = { id: 'r1', user_id: 'u1', work_id: 'w1', status: 'reading', progress_unit: 'volume', progress_current: 3, progress_total: 9, visibility: 'private', read_number: 1 };
    // Sin lectura previa ni perfil: se crea el perfil propio y después la lectura.
    const { client, calls } = fakeClient([
      { data: [], error: null },
      { data: [], error: null },
      { data: [{ id: 'u1' }], error: null },
      { data: [row], error: null },
    ]);
    const log = await createSupabaseReadings(client).saveReadingLog({
      workId: 'w1',
      status: 'reading',
      progress: { unit: 'volumes', current: 3, total: 9 },
      visibility: 'private',
    });
    expect(log.progress).toEqual({ unit: 'volumes', current: 3, total: 9 });
    expect(calls.join(' ')).toContain('"progress_unit":"volume"');
    expect(calls.join(' ')).toContain('"user_id":"u1"');
    // El perfil que se crea es privado y genérico: nada del correo.
    const profileInsert = calls.find((call) => call.includes('"handle"')) ?? '';
    expect(profileInsert).toContain('"is_public":false');
    expect(profileInsert).toContain('"handle":"lector_u1"');
    expect(profileInsert).toContain('"display_name":"Lector"');
  });

  it('una relectura no duplica la obra: se muestra la más reciente', async () => {
    const base = { user_id: 'u1', work_id: 'w1', progress_unit: null, progress_current: null, progress_total: null, visibility: 'private' };
    const { client } = fakeClient([
      { data: [{ ...base, id: 'r1', status: 'finished', read_number: 1 }, { ...base, id: 'r2', status: 'reading', read_number: 2 }], error: null },
    ]);
    const logs = await createSupabaseReadings(client).myReadingLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0]?.id).toBe('r2');
  });

  it('quitar una lectura borra solo las propias de esa obra, con la sesión del usuario', async () => {
    const { client, calls } = fakeClient([{ data: [{ id: 'r1' }, { id: 'r2' }], error: null }]);
    const quitadas = await createSupabaseReadings(client).removeReadingLogs('w1');
    expect(quitadas).toBe(2);
    // Filtra por la cuenta y por la obra: nunca borra lo de otra persona.
    expect(calls).toContain('eq("user_id")');
    expect(calls).toContain('eq("work_id")');
    expect(calls).toContain('delete("")');
  });

  it('un borrado que RLS filtra (cero filas) no se da por hecho', async () => {
    const { client } = fakeClient([{ data: [], error: null }]);
    await expect(createSupabaseReadings(client).removeReadingLogs('w1')).rejects.toMatchObject({ kind: 'permission' });
  });

  it('quitar no toca ejemplares, favoritos, deseados ni listas', async () => {
    const { client, calls } = fakeClient([{ data: [{ id: 'r1' }], error: null }]);
    await createSupabaseReadings(client).removeReadingLogs('w1');
    const texto = calls.join(' ');
    for (const tabla of ['copies', 'favorite_works', 'wishlist_entries', 'list_items', 'reviews']) {
      expect(texto).not.toContain(tabla);
    }
  });
});

describe('Mis lecturas con cuenta: cada estado, sin demo de sustituto', () => {
  it('sin sesión invita a entrar', async () => {
    mockAuth.status = 'signedOut';
    await renderReadings();
    expect(screen.getByText(strings.readings.signInPrompt)).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.readings.signInAction })).toBeTruthy();
    expect(screen.queryByText(DEMO_TITLE)).toBeNull();
  });

  it('sesión caducada', async () => {
    mockAuth.status = 'expired';
    await renderReadings();
    expect(screen.getByText(strings.errors.expired)).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.readings.expiredAction })).toBeTruthy();
  });

  it('cargando', async () => {
    mockReadings.phase = 'loading';
    await renderReadings();
    expect(screen.getByText(strings.readings.loading)).toBeTruthy();
  });

  it.each(['offline', 'permission', 'unknown'] as const)('error %s: lo dice, ofrece reintentar y no muestra la demo', async (kind) => {
    Object.assign(mockReadings, { phase: 'error', error: kind });
    await renderReadings();
    expect(screen.getByText(strings.errors[kind])).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.errors.retry }));
    expect(mockReadings.reload).toHaveBeenCalled();
    expect(screen.queryByText(DEMO_TITLE)).toBeNull();
  });

  it('sin lecturas', async () => {
    await renderReadings();
    expect(screen.getByText(strings.readings.empty)).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.readings.add })).toBeTruthy();
  });

  it('dice el identificador de la cuenta, nunca el correo', async () => {
    // Esta pantalla se enseña y se captura: el correo solo vive en Tu cuenta.
    await renderReadings();
    expect(screen.getByText(strings.account.signedInAs('@ana_lectora'))).toBeTruthy();
    expect(screen.queryByText(new RegExp(mockAuth.email))).toBeNull();
  });

  it('sin perfil cargado no cuenta de quién es la sesión', async () => {
    const previous = mockMyProfile.profile;
    mockMyProfile.profile = null as unknown as { handle: string };
    await renderReadings();
    expect(screen.getByText(strings.account.signedIn)).toBeTruthy();
    expect(screen.queryByText(new RegExp(mockAuth.email))).toBeNull();
    mockMyProfile.profile = previous;
  });

  it('una lectura cuya obra ya no está publicada sigue visible y lo dice', async () => {
    Object.assign(mockReadings, { logs: [LOG], works: new Map() });
    await renderReadings();
    expect(screen.getByRole('button', { name: `${strings.readings.workUnavailable}. Leyendo` })).toBeTruthy();
  });

  it('con lecturas: no afirma nada sobre la propiedad de un ejemplar', async () => {
    Object.assign(mockReadings, { logs: [LOG], works: new Map([[WORK.id, WORK]]) });
    await renderReadings();
    expect(screen.getByRole('button', { name: 'Obra de prueba. Leyendo' })).toBeTruthy();
    expect(screen.queryByText(strings.library.notOwned)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Obra de prueba. Leyendo' }));
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/lecturas/[workId]', params: { workId: 'w1' } });
  });
});

describe('editar una lectura', () => {
  beforeEach(() => {
    Object.assign(mockReadings, { logs: [LOG], works: new Map([[WORK.id, WORK]]) });
  });

  it('si el servidor falla, no muestra «guardado»', async () => {
    mockReadings.save.mockResolvedValue({ ok: false, kind: 'offline' });
    await render(<EditReadingScreen />);
    await fireEvent.press(screen.getByRole('button', { name: strings.readings.save }));
    expect(await screen.findByText(strings.errors.offline)).toBeTruthy();
    expect(screen.queryByText(strings.readings.saved)).toBeNull();
  });

  it('si el servidor confirma, muestra «guardado» con el progreso enviado', async () => {
    mockReadings.save.mockResolvedValue({ ok: true, log: LOG });
    await render(<EditReadingScreen />);
    await fireEvent.press(screen.getByRole('button', { name: strings.readings.save }));
    expect(await screen.findByText(strings.readings.saved)).toBeTruthy();
    expect(mockReadings.save).toHaveBeenCalledWith({ workId: 'w1', status: 'reading', progress: { unit: 'volumes', current: 2, total: 5 }, visibility: 'private' });
  });

  it('un progreso mayor que el total no se envía', async () => {
    await render(<EditReadingScreen />);
    await fireEvent.changeText(screen.getByLabelText(strings.readings.current), '9');
    await fireEvent.press(screen.getByRole('button', { name: strings.readings.save }));
    expect(screen.getByText(strings.readings.progressInvalid)).toBeTruthy();
    expect(mockReadings.save).not.toHaveBeenCalled();
  });
});
