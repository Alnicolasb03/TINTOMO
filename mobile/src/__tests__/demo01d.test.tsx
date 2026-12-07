import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import ExploreScreen from '@/app/(tabs)/explorar';
import WorkScreen from '@/app/obra/[id]';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import type { Edition, Work } from '@/domain/catalog';
import type { Copy, ReadingLog, WishlistEntry } from '@/domain/library';
import { strings } from '@/i18n/es';
import { DemoSessionProvider } from '@/state/demo-session';

// ─── Catálogo, sesión y estado simulados: la pantalla no debe inventar nada ───
jest.mock('@/data/repositories/supabase', () => ({
  ...jest.requireActual('@/data/repositories/supabase'),
  createSupabaseCatalog: jest.fn(),
  createSupabaseSocial: jest.fn(),
}));
jest.mock('@/data/supabase/client', () => ({ supabase: () => ({}) }));

const mockAuth = { status: 'signedIn', email: 'ana@demo.invalid', userId: 'u1', reportExpired: jest.fn() };
jest.mock('@/state/auth', () => ({ ...jest.requireActual('@/state/auth'), useAuth: () => mockAuth }));

const mockReadings: { logs: ReadingLog[]; save: jest.Mock } = { logs: [], save: jest.fn() };
jest.mock('@/state/my-readings', () => ({ useMyReadings: () => mockReadings }));

const mockCollection: {
  copies: Copy[];
  wishlist: WishlistEntry[];
  saveCopy: jest.Mock;
  addWish: jest.Mock;
} = { copies: [], wishlist: [], saveCopy: jest.fn(), addWish: jest.fn() };
jest.mock('@/state/my-collection', () => ({ useMyCollection: () => mockCollection }));

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
let mockParams: Record<string, string> = { id: 'w-manhwa' };
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
}));

const SECTIONS = [
  { id: 'comics', label: 'Cómics', traditions: ['comic_us', 'comic_spanish'] },
  { id: 'manga', label: 'Manga', traditions: ['manga'] },
  { id: 'manhwa_manhua', label: 'Manhwa y manhua', traditions: ['manhwa', 'manhua'] },
];

const base = { workFormats: [], ink: 'cyan' as const, volumes: null, cover: null };
const MANHWA: Work = { ...base, id: 'w-manhwa', title: 'Solo Leveling', creators: ['Chugong'], tradition: 'manhwa' };
const MANGA: Work = { ...base, id: 'w-manga', title: 'Monster', creators: ['Naoki Urasawa'], tradition: 'manga' };
const COMIC: Work = { ...base, id: 'w-comic', title: 'Persépolis', creators: ['Marjane Satrapi'], tradition: 'comic_spanish' };
const WORKS = [MANHWA, MANGA, COMIC];

const EDITION: Edition = {
  id: 'e1',
  workIds: ['w-manhwa'],
  title: 'Solo Leveling 1',
  publisher: 'Ivrea',
  year: 2021,
  binding: 'paperback',
  isbn: '9788418645013',
};

const catalog = (overrides: Partial<Record<string, unknown>> = {}) => {
  (createSupabaseCatalog as jest.Mock).mockReturnValue({
    listWorks: jest.fn().mockResolvedValue(WORKS),
    listSections: jest.fn().mockResolvedValue(SECTIONS),
    getWork: jest.fn().mockResolvedValue(MANHWA),
    editionsOfWork: jest.fn().mockResolvedValue([EDITION]),
    ...overrides,
  });
};

/** La ficha enlaza todavía con las obras demo, así que necesita su proveedor. */
const renderWork = () => render(<DemoSessionProvider><WorkScreen /></DemoSessionProvider>);

/** Lo social de la ficha: por omisión, una obra sin reseñas y sin reseña propia. */
const social = (overrides: Partial<Record<string, unknown>> = {}) => {
  (createSupabaseSocial as jest.Mock).mockReturnValue({
    reviewsOfWork: jest.fn().mockResolvedValue([]),
    myReviewOfWork: jest.fn().mockResolvedValue(null),
    ...overrides,
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  social();
  Object.assign(mockAuth, { status: 'signedIn' });
  Object.assign(mockReadings, { logs: [] });
  Object.assign(mockCollection, { copies: [], wishlist: [] });
  mockParams = { id: 'w-manhwa' };
  mockReadings.save.mockResolvedValue({ ok: true, log: {} });
  mockCollection.saveCopy.mockResolvedValue({ ok: true, copy: {} });
  mockCollection.addWish.mockResolvedValue({ ok: true, entry: {} });
  catalog();
});

describe('Explorar sobre el catálogo real', () => {
  it('enseña las obras del catálogo y cuántas se ven', async () => {
    await render(<ExploreScreen />);
    expect(await screen.findByText('Solo Leveling')).toBeTruthy();
    expect(screen.getByText('Monster')).toBeTruthy();
    expect(screen.getByText(strings.explore.count(3, 3))).toBeTruthy();
  });

  it('manhwa aparece en su sección, no como «Otros» ni como manga', async () => {
    await render(<ExploreScreen />);
    await screen.findByText('Solo Leveling');
    expect(screen.getByText('Chugong · Manhwa y manhua')).toBeTruthy();
    expect(screen.queryByText(/Otros/)).toBeNull();
  });

  it('la búsqueda filtra sin tildes y dice cuándo no hay nada', async () => {
    await render(<ExploreScreen />);
    await screen.findByText('Solo Leveling');
    await fireEvent.changeText(screen.getByLabelText(strings.explore.searchLabel), 'persepolis');
    await waitFor(() => expect(screen.queryByText('Solo Leveling')).toBeNull());
    expect(screen.getByText('Persépolis')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText(strings.explore.searchLabel), 'zzz');
    expect(await screen.findByText(strings.explore.noResults)).toBeTruthy();
  });

  it('el filtro de sección deja solo esa sección', async () => {
    await render(<ExploreScreen />);
    await screen.findByText('Solo Leveling');
    await fireEvent.press(screen.getByText('Manga'));
    await waitFor(() => expect(screen.queryByText('Solo Leveling')).toBeNull());
    expect(screen.getByText('Monster')).toBeTruthy();
  });

  it('abre la ficha de la obra que se toca', async () => {
    await render(<ExploreScreen />);
    await fireEvent.press(await screen.findByLabelText(/^Solo Leveling\./));
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/obra/[id]', params: { id: 'w-manhwa' } });
  });

  it('un fallo del catálogo se cuenta y se puede reintentar', async () => {
    catalog({ listWorks: jest.fn().mockRejectedValue({ message: 'TypeError: Network request failed' }) });
    await render(<ExploreScreen />);
    expect(await screen.findByText(strings.errors.offline)).toBeTruthy();
    expect(screen.getByText(strings.errors.retry)).toBeTruthy();
  });

  it('se puede explorar sin sesión', async () => {
    Object.assign(mockAuth, { status: 'signedOut' });
    await render(<ExploreScreen />);
    expect(await screen.findByText('Solo Leveling')).toBeTruthy();
  });
});

describe('ficha de obra sobre el catálogo real', () => {
  it('enseña obra, sección y su edición con ISBN', async () => {
    await renderWork();
    expect(await screen.findByText('Solo Leveling')).toBeTruthy();
    expect(screen.getByText(/Manhwa y manhua/)).toBeTruthy();
    expect(screen.getByText('Solo Leveling 1')).toBeTruthy();
    expect(screen.getByText(/Ivrea/)).toBeTruthy();
    expect(screen.getByText('ISBN 9788418645013')).toBeTruthy();
  });

  it('elegir no guarda: solo escribe el botón de confirmar', async () => {
    await renderWork();
    await fireEvent.press(await screen.findByText(strings.work.addReading));
    expect(mockReadings.save).not.toHaveBeenCalled();
    expect(screen.getByText(strings.work.addReadingHint)).toBeTruthy();

    await fireEvent.press(screen.getByText(strings.work.confirm));
    await waitFor(() => expect(mockReadings.save).toHaveBeenCalledTimes(1));
    expect(mockReadings.save).toHaveBeenCalledWith({
      workId: 'w-manhwa',
      status: 'pending',
      progress: null,
      visibility: 'private',
    });
    expect(await screen.findByText(strings.work.saved)).toBeTruthy();
  });

  it('cancelar no guarda nada', async () => {
    await renderWork();
    await fireEvent.press(await screen.findByText(strings.work.ownEdition));
    await fireEvent.press(screen.getByText(strings.work.cancel));
    expect(mockCollection.saveCopy).not.toHaveBeenCalled();
    expect(screen.getByText(strings.work.ownEdition)).toBeTruthy();
  });

  it('guarda el ejemplar de la edición elegida', async () => {
    await renderWork();
    await fireEvent.press(await screen.findByText(strings.work.ownEdition));
    await fireEvent.press(screen.getByText(strings.work.confirm));
    await waitFor(() =>
      expect(mockCollection.saveCopy).toHaveBeenCalledWith({ editionId: 'e1', medium: 'physical' }),
    );
  });

  it('guarda el deseo de la edición elegida', async () => {
    await renderWork();
    await fireEvent.press(await screen.findByText(strings.work.wantEdition));
    await fireEvent.press(screen.getByText(strings.work.confirm));
    await waitFor(() => expect(mockCollection.addWish).toHaveBeenCalledWith('w-manhwa', 'e1'));
  });

  it('un fallo al guardar se cuenta y no se da por guardado', async () => {
    mockReadings.save.mockResolvedValue({ ok: false, kind: 'permission' });
    await renderWork();
    await fireEvent.press(await screen.findByText(strings.work.addReading));
    await fireEvent.press(screen.getByText(strings.work.confirm));
    expect(await screen.findByText(strings.errors.permission)).toBeTruthy();
    expect(screen.queryByText(strings.work.saved)).toBeNull();
  });

  it('lo que ya está en la cuenta no se ofrece otra vez', async () => {
    Object.assign(mockReadings, {
      logs: [{ id: 'r1', userId: 'u1', workId: 'w-manhwa', status: 'reading', progress: null, visibility: 'private' }],
    });
    Object.assign(mockCollection, {
      copies: [{ id: 'c1', userId: 'u1', editionId: 'e1', medium: 'physical', note: null }],
      wishlist: [{ id: 'd1', userId: 'u1', workId: 'w-manhwa', editionId: 'e1' }],
    });
    await renderWork();
    expect(await screen.findByText(strings.work.alreadyReading)).toBeTruthy();
    expect(screen.getByText(strings.work.alreadyOwned)).toBeTruthy();
    expect(screen.getByText(strings.work.alreadyWanted)).toBeTruthy();
    expect(screen.queryByText(strings.work.addReading)).toBeNull();
    expect(screen.queryByText(strings.work.ownEdition)).toBeNull();
    expect(screen.queryByText(strings.work.wantEdition)).toBeNull();
  });

  it('sin sesión se mira pero no se guarda', async () => {
    Object.assign(mockAuth, { status: 'signedOut' });
    await renderWork();
    expect(await screen.findByText(strings.work.signInToSave)).toBeTruthy();
    expect(screen.queryByText(strings.work.addReading)).toBeNull();
  });

  it('una obra de los datos demo se abre pero avisa de que no se guarda', async () => {
    mockParams = { id: 'd1' };
    catalog({ getWork: jest.fn().mockResolvedValue(null), editionsOfWork: jest.fn().mockResolvedValue([]) });
    await renderWork();
    expect(await screen.findByText(strings.work.demoNotice)).toBeTruthy();
    expect(screen.queryByText(strings.work.addReading)).toBeNull();
  });

  it('un identificador que no existe en ninguna parte lo dice, no se queda cargando', async () => {
    mockParams = { id: 'no-existe' };
    catalog({ getWork: jest.fn().mockResolvedValue(null), editionsOfWork: jest.fn().mockResolvedValue([]) });
    await renderWork();
    expect(await screen.findByText(strings.work.notFound)).toBeTruthy();
  });

  it('un fallo del catálogo en una obra que tampoco es demo se cuenta', async () => {
    mockParams = { id: 'no-existe' };
    catalog({ getWork: jest.fn().mockRejectedValue({ message: 'TypeError: Network request failed' }) });
    await renderWork();
    expect(await screen.findByText(strings.errors.offline)).toBeTruthy();
  });
});
