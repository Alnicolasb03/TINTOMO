import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import CommunityScreen from '@/app/(tabs)/comunidad';
import ProfileScreen from '@/app/(tabs)/perfil';
import ListScreen from '@/app/lista/[id]';
import ReviewScreen from '@/app/resena/[workId]';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import type { ProfileStats } from '@/data/repositories/types';
import type { Work } from '@/domain/catalog';
import type { ReadingList, UserProfile } from '@/domain/social';
import { strings } from '@/i18n/es';

// Una carga que falla y se vuelve a intentar: lo que la etapa G añade a toda la app.
jest.mock('@/data/repositories/supabase', () => ({
  ...jest.requireActual('@/data/repositories/supabase'),
  createSupabaseCatalog: jest.fn(),
  createSupabaseSocial: jest.fn(),
}));
jest.mock('@/data/supabase/client', () => ({ supabase: () => ({}) }));

const mockAuth = { status: 'signedIn', email: 'ana@demo.invalid', userId: 'u1', reportExpired: jest.fn() };
jest.mock('@/state/auth', () => ({ ...jest.requireActual('@/state/auth'), useAuth: () => mockAuth }));

const mockProfile = {
  phase: 'error' as string,
  error: 'offline' as string | null,
  profile: null as UserProfile | null,
  stats: null as ProfileStats | null,
  works: new Map<string, Work>(),
  reload: jest.fn(),
  save: jest.fn(),
  setFavorites: jest.fn(),
};
jest.mock('@/state/my-profile', () => ({ useMyProfile: () => mockProfile }));

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({ id: 'l1', workId: 'w1' }),
}));

const AKIRA: Work = {
  id: 'w1',
  title: 'Akira',
  creators: ['Katsuhiro Otomo'],
  tradition: 'manga',
  workFormats: [],
  ink: 'cyan',
  volumes: null,
  cover: null,
};

const LIST: ReadingList = {
  id: 'l1',
  ownerId: 'u1',
  title: 'Para empezar en el manga',
  description: '',
  workIds: ['w1'],
  visibility: 'public',
  createdOn: '2026-12-07',
};

const offline = () => new Error('Network request failed');

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(mockAuth, { status: 'signedIn', userId: 'u1' });
  Object.assign(mockProfile, { phase: 'error', error: 'offline', profile: null, stats: null });
  (createSupabaseCatalog as jest.Mock).mockReturnValue({
    worksByIds: jest.fn().mockResolvedValue([AKIRA]),
    listWorks: jest.fn().mockResolvedValue([AKIRA]),
    getWork: jest.fn().mockResolvedValue(AKIRA),
  });
});

describe('Una carga que falla ofrece volver a intentarlo', () => {
  it('Perfil: reintentar vuelve a pedir el perfil', async () => {
    await render(<ProfileScreen />);

    expect(screen.getByText(strings.errors.offline)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.errors.retry }));

    expect(mockProfile.reload).toHaveBeenCalledTimes(1);
  });

  it('Con la sesión caducada no se ofrece reintentar: lo que toca es volver a entrar', async () => {
    Object.assign(mockProfile, { error: 'expired' });
    await render(<ProfileScreen />);

    expect(screen.getByText(strings.errors.expired)).toBeTruthy();
    expect(screen.queryByRole('button', { name: strings.errors.retry })).toBeNull();
  });

  it('Comunidad: tras reintentar enseña lo que el servidor devuelve', async () => {
    const publicLists = jest.fn().mockRejectedValueOnce(offline()).mockResolvedValue([LIST]);
    (createSupabaseSocial as jest.Mock).mockReturnValue({
      publicLists,
      publicReviews: jest.fn().mockResolvedValue([]),
      myLists: jest.fn().mockResolvedValue([]),
    });

    await render(<CommunityScreen />);
    await waitFor(() => expect(screen.getByText(strings.errors.offline)).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: strings.errors.retry }));

    await waitFor(() => expect(screen.getByText(LIST.title)).toBeTruthy());
    expect(screen.queryByText(strings.errors.offline)).toBeNull();
  });

  it('Lista: reintentar recupera la lista que no pudo cargarse', async () => {
    const listById = jest.fn().mockRejectedValueOnce(offline()).mockResolvedValue(LIST);
    (createSupabaseSocial as jest.Mock).mockReturnValue({ listById, myLists: jest.fn().mockResolvedValue([LIST]) });

    await render(<ListScreen />);
    await waitFor(() => expect(screen.getByText(strings.errors.offline)).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: strings.errors.retry }));

    await waitFor(() => expect(screen.getByText(LIST.title)).toBeTruthy());
  });

  it('Reseña: reintentar recupera el editor', async () => {
    const myReviewOfWork = jest.fn().mockRejectedValueOnce(offline()).mockResolvedValue(null);
    (createSupabaseSocial as jest.Mock).mockReturnValue({ myReviewOfWork });

    await render(<ReviewScreen />);
    await waitFor(() => expect(screen.getByText(strings.errors.offline)).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: strings.errors.retry }));

    await waitFor(() => expect(screen.getByText(strings.review.rating)).toBeTruthy());
  });
});
