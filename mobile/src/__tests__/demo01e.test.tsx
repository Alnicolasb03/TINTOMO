import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import HomeScreen from '@/app/(tabs)/index';
import ProfileScreen from '@/app/(tabs)/perfil';
import EditProfileScreen from '@/app/editar-perfil';
import { createSupabaseCatalog } from '@/data/repositories/supabase';
import { profileFromRow, type ProfileRow } from '@/data/repositories/mappers';
import type { ProfileStats } from '@/data/repositories/types';
import type { Work } from '@/domain/catalog';
import type { ReadingLog } from '@/domain/library';
import type { UserProfile } from '@/domain/social';
import { strings } from '@/i18n/es';

// ─── Catálogo, sesión y perfil simulados: nada de esto se inventa en pantalla ───
jest.mock('@/data/repositories/supabase', () => ({
  ...jest.requireActual('@/data/repositories/supabase'),
  createSupabaseCatalog: jest.fn(),
}));
jest.mock('@/data/supabase/client', () => ({ supabase: () => ({}) }));

const mockAuth = { status: 'signedIn', email: 'ana@demo.invalid', userId: 'u1', reportExpired: jest.fn() };
jest.mock('@/state/auth', () => ({ ...jest.requireActual('@/state/auth'), useAuth: () => mockAuth }));

const mockReadings: { logs: ReadingLog[]; works: Map<string, Work> } = { logs: [], works: new Map() };
jest.mock('@/state/my-readings', () => ({ useMyReadings: () => mockReadings }));

interface MockProfile {
  phase: string;
  error: string | null;
  profile: UserProfile | null;
  stats: ProfileStats | null;
  works: Map<string, Work>;
  reload: jest.Mock;
  save: jest.Mock;
  setFavorites: jest.Mock;
}
const mockProfile: MockProfile = {
  phase: 'ready',
  error: null,
  profile: null,
  stats: null,
  works: new Map(),
  reload: jest.fn(),
  save: jest.fn(),
  setFavorites: jest.fn(),
};
jest.mock('@/state/my-profile', () => ({ useMyProfile: () => mockProfile }));

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({}),
}));

const SECTIONS = [
  { id: 'comics', label: 'Cómics', traditions: ['comic_us', 'comic_spanish'] },
  { id: 'manga', label: 'Manga', traditions: ['manga'] },
];

const base = { workFormats: [], ink: 'cyan' as const, volumes: null, cover: null };
const PERSEPOLIS: Work = {
  ...base,
  id: 'w-comic',
  title: 'Persépolis',
  creators: ['Marjane Satrapi'],
  tradition: 'comic_spanish',
};
const MONSTER: Work = { ...base, id: 'w-manga', title: 'Monster', creators: ['Naoki Urasawa'], tradition: 'manga' };
const WORKS = [PERSEPOLIS, MONSTER];

const PROFILE: UserProfile = {
  id: 'u1',
  handle: 'ana_lectora',
  displayName: 'Ana Lectora',
  bio: 'Leo despacio y releo mucho.',
  ink: 'cyan',
  showHeader: true,
  favoriteWorkIds: ['w-comic', 'w-manga'],
  collectionVisibility: 'followers',
  favoritesVisibility: 'public',
  isPublic: true,
};

const STATS: ProfileStats = { finished: 7, reading: 2, reviews: 3, averageRating: 4.25 };

const catalog = (overrides: Record<string, unknown> = {}) => {
  (createSupabaseCatalog as jest.Mock).mockReturnValue({
    listWorks: jest.fn().mockResolvedValue(WORKS),
    listSections: jest.fn().mockResolvedValue(SECTIONS),
    ...overrides,
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(mockAuth, { status: 'signedIn' });
  Object.assign(mockReadings, { logs: [], works: new Map() });
  Object.assign(mockProfile, {
    phase: 'ready',
    error: null,
    profile: PROFILE,
    stats: STATS,
    works: new Map(WORKS.map((work) => [work.id, work])),
  });
  catalog();
});

describe('Inicio sobre el catálogo real', () => {
  it('enseña una estantería del catálogo, por sección, y dice cuántas obras hay', async () => {
    await render(<HomeScreen />);
    await waitFor(() => expect(screen.getByText(strings.home.fromCatalog)).toBeTruthy());
    expect(screen.getByText(strings.home.fromCatalogCaption(2))).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Persépolis/ })).toBeTruthy();
    // La sección activa es la primera: el manga está en otra.
    expect(screen.queryByRole('button', { name: /^Monster/ })).toBeNull();

    await fireEvent.press(screen.getByRole('tab', { name: 'Manga' }));
    expect(screen.getByRole('button', { name: /^Monster/ })).toBeTruthy();
  });

  it('no promete novedades ni recomendaciones que no existen', async () => {
    await render(<HomeScreen />);
    await waitFor(() => expect(screen.getByText(strings.home.noFeedNote)).toBeTruthy());
    expect(screen.queryByText(strings.home.editorialNote)).toBeNull();
  });

  it('con sesión y una lectura en curso la enseña; sin sesión invita a entrar', async () => {
    Object.assign(mockReadings, {
      logs: [
        {
          id: 'r1',
          workId: 'w-comic',
          status: 'reading',
          progress: { unit: 'volumes', current: 4, total: 12 },
          visibility: 'private',
          userId: 'u1',
        } as ReadingLog,
      ],
      works: new Map([['w-comic', PERSEPOLIS]]),
    });
    await render(<HomeScreen />);
    expect(screen.getByText(strings.home.continueReading)).toBeTruthy();

    Object.assign(mockAuth, { status: 'signedOut' });
    await render(<HomeScreen />);
    expect(screen.getAllByText(strings.home.signInPrompt).length).toBeGreaterThan(0);
    expect(screen.queryByText(strings.home.continueReading)).toBeNull();
  });

  it('un fallo del servidor se cuenta, no se tapa con la demostración', async () => {
    catalog({ listWorks: jest.fn().mockRejectedValue(new Error('Network request failed')) });
    await render(<HomeScreen />);
    await waitFor(() => expect(screen.getByText(strings.errors.offline)).toBeTruthy());
    expect(screen.queryByText(strings.home.fromCatalog)).toBeNull();
  });
});

describe('Perfil propio sobre datos reales', () => {
  it('enseña identidad, favoritas, cifras y privacidad', async () => {
    await render(<ProfileScreen />);
    expect(screen.getByRole('header', { name: 'Ana Lectora' })).toBeTruthy();
    expect(screen.getByText('@ana_lectora')).toBeTruthy();
    expect(screen.getByText(PROFILE.bio)).toBeTruthy();
    expect(screen.getByRole('button', { name: '1. Persépolis' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '2. Monster' })).toBeTruthy();
    // Cada cifra se anuncia con su rótulo: sueltas, los números no dicen nada (etapa G).
    expect(screen.getByLabelText(`${strings.profile.finished}: 7`)).toBeTruthy();
    expect(screen.getByLabelText(`${strings.profile.average}: 4,25`)).toBeTruthy();
    // El ajuste se anuncia junto a su valor, no suelto (etapa G).
    expect(
      screen.getByLabelText(`${strings.profile.collectionVisibility}: ${strings.profile.visibility.followers}`),
    ).toBeTruthy();
    expect(screen.getByText(strings.profile.socialPending)).toBeTruthy();
  });

  it('sin sesión pide entrar y no dibuja un perfil cualquiera', async () => {
    Object.assign(mockAuth, { status: 'signedOut' });
    await render(<ProfileScreen />);
    expect(screen.getByText(strings.profile.signInPrompt)).toBeTruthy();
    expect(screen.queryByText('Ana Lectora')).toBeNull();
  });

  it('un fallo de carga se dice; sin favoritas se invita a elegirlas', async () => {
    Object.assign(mockProfile, { phase: 'error', error: 'offline', profile: null, stats: null });
    await render(<ProfileScreen />);
    expect(screen.getByText(strings.errors.offline)).toBeTruthy();

    Object.assign(mockProfile, {
      phase: 'ready',
      error: null,
      profile: { ...PROFILE, favoriteWorkIds: [] },
      stats: STATS,
    });
    await render(<ProfileScreen />);
    expect(screen.getByText(strings.profile.chooseFavorites)).toBeTruthy();
  });
});

describe('Editar el perfil', () => {
  it('escribir no guarda: solo guarda el botón, y solo manda lo que cambió', async () => {
    mockProfile.save.mockResolvedValue({ ok: true, profile: PROFILE });
    await render(<EditProfileScreen />);

    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.bio), 'Otra biografía');
    expect(mockProfile.save).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.save }));
    expect(mockProfile.save).toHaveBeenCalledWith({ bio: 'Otra biografía' });
    expect(screen.getByText(strings.editProfile.saved)).toBeTruthy();
  });

  it('rechaza un identificador imposible y un nombre vacío antes de escribir', async () => {
    await render(<EditProfileScreen />);

    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.handle), 'ab');
    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.save }));
    expect(screen.getByText(strings.editProfile.handleInvalid)).toBeTruthy();
    expect(mockProfile.save).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.handle), 'ana_lectora');
    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.name), '  ');
    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.save }));
    expect(screen.getByText(strings.editProfile.nameEmpty)).toBeTruthy();
    expect(mockProfile.save).not.toHaveBeenCalled();
  });

  it('un identificador ocupado se explica como tal', async () => {
    mockProfile.save.mockResolvedValue({ ok: false, kind: 'duplicate' });
    await render(<EditProfileScreen />);

    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.handle), 'bruno_demo');
    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.save }));
    expect(screen.getByText(strings.editProfile.handleTaken)).toBeTruthy();
  });

  it('un permiso que falta no se cuenta como guardado', async () => {
    mockProfile.save.mockResolvedValue({ ok: false, kind: 'permission' });
    await render(<EditProfileScreen />);

    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.bio), 'Tercera versión');
    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.save }));
    expect(screen.getByText(strings.errors.permission)).toBeTruthy();
    expect(screen.queryByText(strings.editProfile.saved)).toBeNull();
  });

  it('las favoritas se reordenan, se quitan y se guardan enteras', async () => {
    mockProfile.setFavorites.mockResolvedValue({ ok: true, workIds: ['w-manga', 'w-comic'] });
    await render(<EditProfileScreen />);

    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.moveDown('Persépolis') }));
    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.saveFavorites }));
    expect(mockProfile.setFavorites).toHaveBeenCalledWith(['w-manga', 'w-comic']);
    expect(screen.getByText(strings.editProfile.favoritesSaved)).toBeTruthy();
  });

  it('se añade una favorita del catálogo real, no de la demostración', async () => {
    Object.assign(mockProfile, { profile: { ...PROFILE, favoriteWorkIds: ['w-comic'] } });
    await render(<EditProfileScreen />);

    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.pickFavorites }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: strings.editProfile.add('Monster') })).toBeTruthy(),
    );
    // Lo ya elegido no se ofrece dos veces.
    expect(screen.queryByRole('button', { name: strings.editProfile.add('Persépolis') })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: strings.editProfile.add('Monster') }));
    expect(screen.getByText(strings.editProfile.favoritesCount(2, 5))).toBeTruthy();
  });
});

describe('fila de perfil → perfil de la interfaz', () => {
  const row: ProfileRow = {
    id: 'u1',
    handle: 'ana_lectora',
    display_name: 'Ana Lectora',
    bio: 'Leo despacio.',
    ink: 'magenta',
    show_header: true,
    favorites_visibility: 'public',
    collection_visibility: 'followers',
    is_public: true,
  };

  it('traduce la fila y conserva el orden de las favoritas', () => {
    const profile = profileFromRow(row, ['w2', 'w1']);
    expect(profile).toMatchObject({
      id: 'u1',
      handle: 'ana_lectora',
      displayName: 'Ana Lectora',
      ink: 'magenta',
      favoritesVisibility: 'public',
      collectionVisibility: 'followers',
      isPublic: true,
    });
    expect(profile.favoriteWorkIds).toEqual(['w2', 'w1']);
  });

  it('ante un valor que no reconoce elige lo más discreto', () => {
    const profile = profileFromRow({ ...row, ink: 'verde', favorites_visibility: 'vecinos' }, []);
    expect(profile.ink).toBe('cyan');
    expect(profile.favoritesVisibility).toBe('private');
    expect(profile.favoriteWorkIds).toEqual([]);
  });
});
