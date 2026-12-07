import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import CommunityScreen from '@/app/(tabs)/comunidad';
import ListScreen from '@/app/lista/[id]';
import ReviewScreen from '@/app/resena/[workId]';
import { listFromRow, reviewFromRow, type ListRow, type ReviewRow } from '@/data/repositories/mappers';
import { createSupabaseCatalog, createSupabaseSocial } from '@/data/repositories/supabase';
import type { Work } from '@/domain/catalog';
import type { ReadingList, Review } from '@/domain/social';
import { strings } from '@/i18n/es';
import { socialChanged } from '@/state/social-revision';

jest.mock('@/data/repositories/supabase', () => ({
  ...jest.requireActual('@/data/repositories/supabase'),
  createSupabaseCatalog: jest.fn(),
  createSupabaseSocial: jest.fn(),
}));
jest.mock('@/data/supabase/client', () => ({ supabase: () => ({}) }));

const mockAuth = { status: 'signedIn', email: 'ana@demo.invalid', userId: 'u1', reportExpired: jest.fn() };
jest.mock('@/state/auth', () => ({ ...jest.requireActual('@/state/auth'), useAuth: () => mockAuth }));

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
let mockParams: Record<string, string> = { id: 'l1', workId: 'w1' };
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
}));

const base = { workFormats: [], ink: 'cyan' as const, volumes: null, cover: null };
const AKIRA: Work = { ...base, id: 'w1', title: 'Akira', creators: ['Katsuhiro Otomo'], tradition: 'manga' };
const ARRUGAS: Work = { ...base, id: 'w2', title: 'Arrugas', creators: ['Paco Roca'], tradition: 'comic_spanish' };

const MY_LIST: ReadingList = {
  id: 'l1',
  ownerId: 'u1',
  title: 'Para empezar en el manga',
  description: 'Cuatro puertas de entrada.',
  workIds: ['w1'],
  visibility: 'public',
  createdOn: '2026-12-07',
};

const SOMEONE_ELSES: ReadingList = { ...MY_LIST, id: 'l2', ownerId: 'u2', title: 'Lista de Bruno' };

const REVIEW: Review = {
  id: 'r1',
  authorId: 'u2',
  workId: 'w1',
  rating: 4.5,
  body: 'Una obra que no se parece a ninguna otra.',
  hasSpoilers: false,
  visibility: 'public',
  createdOn: '2026-12-01',
};

const social = (overrides: Record<string, unknown> = {}) => {
  const repo = {
    publicLists: jest.fn().mockResolvedValue([MY_LIST]),
    publicReviews: jest.fn().mockResolvedValue([
      { review: REVIEW, author: { id: 'u2', handle: 'bruno', displayName: 'Bruno Salas', ink: 'magenta' } },
    ]),
    myLists: jest.fn().mockResolvedValue([MY_LIST]),
    listById: jest.fn().mockResolvedValue(MY_LIST),
    createList: jest.fn().mockResolvedValue({ ...MY_LIST, id: 'l9', title: 'Nueva' }),
    saveList: jest.fn().mockResolvedValue(MY_LIST),
    removeList: jest.fn().mockResolvedValue(undefined),
    addToList: jest.fn().mockResolvedValue(MY_LIST),
    removeFromList: jest.fn().mockResolvedValue({ ...MY_LIST, workIds: [] }),
    myReviewOfWork: jest.fn().mockResolvedValue(null),
    saveReview: jest.fn().mockResolvedValue(REVIEW),
    removeReview: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  (createSupabaseSocial as jest.Mock).mockReturnValue(repo);
  return repo;
};

const catalog = () => {
  (createSupabaseCatalog as jest.Mock).mockReturnValue({
    worksByIds: jest.fn().mockResolvedValue([AKIRA, ARRUGAS]),
    listWorks: jest.fn().mockResolvedValue([AKIRA, ARRUGAS]),
    getWork: jest.fn().mockResolvedValue(AKIRA),
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  Object.assign(mockAuth, { status: 'signedIn', userId: 'u1' });
  mockParams = { id: 'l1', workId: 'w1' };
  social();
  catalog();
});

describe('Comunidad sobre datos reales', () => {
  it('enseña lo público y dice que el seguimiento no está', async () => {
    await render(<CommunityScreen />);
    await waitFor(() => expect(screen.getByText('Para empezar en el manga')).toBeTruthy());
    expect(screen.getByText('Bruno Salas')).toBeTruthy();
    expect(screen.getByText(strings.community.followPending)).toBeTruthy();
    expect(screen.queryByRole('button', { name: strings.profile.follow })).toBeNull();
  });

  it('sin nada público lo dice, en vez de rellenarlo con la demostración', async () => {
    social({ publicLists: jest.fn().mockResolvedValue([]), publicReviews: jest.fn().mockResolvedValue([]) });
    await render(<CommunityScreen />);
    await waitFor(() => expect(screen.getByText(strings.community.noPublicLists)).toBeTruthy());
    expect(screen.getByText(strings.community.noPublicReviews)).toBeTruthy();
    expect(screen.queryByText('Memorias dibujadas')).toBeNull();
  });

  it('crea una lista y abre la que acaba de crear', async () => {
    const repo = social();
    await render(<CommunityScreen />);
    await waitFor(() => expect(screen.getByText('Para empezar en el manga')).toBeTruthy());
    await fireEvent.press(screen.getByRole('tab', { name: strings.community.mine }));

    await fireEvent.changeText(screen.getByLabelText(strings.community.listTitle), 'Novela gráfica española');
    await fireEvent.press(screen.getByRole('button', { name: strings.community.createList }));

    expect(repo.createList).toHaveBeenCalledWith({
      title: 'Novela gráfica española',
      description: '',
      visibility: 'private',
    });
    // Nace privada: publicarla es una decisión aparte, dentro de la lista.
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/lista/[id]', params: { id: 'l9' } });
  });

  it('tras escribir en otra pantalla se recarga, en vez de enseñar lo de antes', async () => {
    // El fallo que esto cubre: guardar la lista en su pantalla y volver aquí seguía
    // enseñando «0 obras · Solo tú» para una lista que ya tenía dos obras y era pública.
    const stale: ReadingList = { ...MY_LIST, workIds: [], visibility: 'private' };
    const repo = social({ myLists: jest.fn().mockResolvedValue([stale]) });
    await render(<CommunityScreen />);
    await waitFor(() => expect(screen.getByText('Para empezar en el manga')).toBeTruthy());
    await fireEvent.press(screen.getByRole('tab', { name: strings.community.mine }));
    expect(screen.getByText(`${strings.list.works(0)} · ${strings.profile.visibility.private}`)).toBeTruthy();

    repo.myLists.mockResolvedValue([MY_LIST]);
    await act(async () => {
      socialChanged();
    });

    await waitFor(() =>
      expect(
        screen.getByText(`${strings.list.works(MY_LIST.workIds.length)} · ${strings.profile.visibility.public}`),
      ).toBeTruthy(),
    );
  });

  it('sin sesión no ofrece crear listas', async () => {
    Object.assign(mockAuth, { status: 'signedOut' });
    await render(<CommunityScreen />);
    await waitFor(() => expect(screen.getByText('Para empezar en el manga')).toBeTruthy());
    await fireEvent.press(screen.getByRole('tab', { name: strings.community.mine }));

    expect(screen.getByText(strings.community.signInPrompt)).toBeTruthy();
    expect(screen.queryByRole('button', { name: strings.community.createList })).toBeNull();
  });
});

describe('Una lista', () => {
  it('la mía se edita, la ajena solo se lee', async () => {
    await render(<ListScreen />);
    await waitFor(() => expect(screen.getByText('Akira')).toBeTruthy());
    expect(screen.getByRole('button', { name: strings.list.addWorks })).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.list.takeOut('Akira') })).toBeTruthy();

    social({ listById: jest.fn().mockResolvedValue(SOMEONE_ELSES) });
    await render(<ListScreen />);
    await waitFor(() => expect(screen.getByText('Lista de Bruno')).toBeTruthy());
    expect(screen.queryByRole('button', { name: strings.list.addWorks })).toBeNull();
    expect(screen.queryByRole('button', { name: strings.list.remove })).toBeNull();
  });

  it('una lista que no está o no se comparte lo dice', async () => {
    social({ listById: jest.fn().mockResolvedValue(null) });
    await render(<ListScreen />);
    await waitFor(() => expect(screen.getByText(strings.list.unavailable)).toBeTruthy());
  });

  it('añade una obra del catálogo real y quita otra', async () => {
    const repo = social();
    await render(<ListScreen />);
    await waitFor(() => expect(screen.getByText('Akira')).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: strings.list.addWorks }));
    await waitFor(() => expect(screen.getByRole('button', { name: strings.list.add('Arrugas') })).toBeTruthy());
    // Lo que ya está en la lista no se ofrece otra vez.
    expect(screen.queryByRole('button', { name: strings.list.add('Akira') })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: strings.list.add('Arrugas') }));
    expect(repo.addToList).toHaveBeenCalledWith('l1', 'w2');

    await fireEvent.press(screen.getByRole('button', { name: strings.list.takeOut('Akira') }));
    expect(repo.removeFromList).toHaveBeenCalledWith('l1', 'w1');
  });

  it('borrar pide confirmación antes de borrar', async () => {
    const repo = social();
    await render(<ListScreen />);
    await waitFor(() => expect(screen.getByText('Akira')).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: strings.list.remove }));
    expect(repo.removeList).not.toHaveBeenCalled();
    expect(screen.getByText(strings.list.confirmRemove)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: strings.list.remove }));
    expect(repo.removeList).toHaveBeenCalledWith('l1');
  });
});

describe('Tu reseña', () => {
  it('no se guarda vacía: hace falta puntuación o texto', async () => {
    const repo = social();
    await render(<ReviewScreen />);
    await waitFor(() => expect(screen.getByText(strings.review.rating)).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: strings.review.save }));
    expect(repo.saveReview).not.toHaveBeenCalled();
    expect(screen.getByText(strings.review.empty)).toBeTruthy();
  });

  it('guarda puntuación, texto y visibilidad, y lo confirma', async () => {
    const repo = social();
    await render(<ReviewScreen />);
    await waitFor(() => expect(screen.getByText(strings.review.rating)).toBeTruthy());

    await fireEvent.press(screen.getByRole('radio', { name: strings.review.star('4') }));
    await fireEvent.changeText(screen.getByLabelText(strings.review.body), 'Me ha gustado.');
    await fireEvent.press(screen.getByRole('button', { name: strings.review.save }));

    expect(repo.saveReview).toHaveBeenCalledWith({
      workId: 'w1',
      rating: 4,
      body: 'Me ha gustado.',
      hasSpoilers: false,
      visibility: 'private',
    });
    expect(screen.getByText(strings.review.saved)).toBeTruthy();
  });

  it('un fallo del servidor no se cuenta como guardado', async () => {
    social({ saveReview: jest.fn().mockRejectedValue(Object.assign(new Error('no'), { code: '42501' })) });
    await render(<ReviewScreen />);
    await waitFor(() => expect(screen.getByText(strings.review.rating)).toBeTruthy());

    await fireEvent.press(screen.getByRole('radio', { name: strings.review.star('3') }));
    await fireEvent.press(screen.getByRole('button', { name: strings.review.save }));

    expect(screen.getByText(strings.errors.permission)).toBeTruthy();
    expect(screen.queryByText(strings.review.saved)).toBeNull();
  });

  it('la que ya existe se puede borrar; la que no existe, no', async () => {
    social({ myReviewOfWork: jest.fn().mockResolvedValue(REVIEW) });
    await render(<ReviewScreen />);
    await waitFor(() => expect(screen.getByText(strings.review.rating)).toBeTruthy());
    expect(screen.getByRole('button', { name: strings.review.remove })).toBeTruthy();

    social({ myReviewOfWork: jest.fn().mockResolvedValue(null) });
    await render(<ReviewScreen />);
    await waitFor(() => expect(screen.getByText(strings.review.rating)).toBeTruthy());
    expect(screen.queryByRole('button', { name: strings.review.remove })).toBeNull();
  });

  it('sin sesión pide entrar en vez de enseñar el formulario', async () => {
    Object.assign(mockAuth, { status: 'signedOut' });
    await render(<ReviewScreen />);
    expect(screen.getByText(strings.review.signInPrompt)).toBeTruthy();
    expect(screen.queryByLabelText(strings.review.body)).toBeNull();
  });
});

describe('filas del servidor → reseñas y listas', () => {
  const reviewRow: ReviewRow = {
    id: 'r1',
    author_id: 'u2',
    work_id: 'w1',
    rating: '4.5',
    body: 'Buena.',
    has_spoilers: false,
    visibility: 'public',
    created_at: '2026-12-01T10:00:00Z',
  };

  it('la puntuación llega como cadena y se convierte aquí', () => {
    expect(reviewFromRow(reviewRow).rating).toBe(4.5);
  });

  it('una reseña sin nota es válida, y sin texto también', () => {
    expect(reviewFromRow({ ...reviewRow, rating: null }).rating).toBeNull();
    expect(reviewFromRow({ ...reviewRow, body: null }).body).toBe('');
  });

  it('una visibilidad que no se reconoce se trata como privada', () => {
    expect(reviewFromRow({ ...reviewRow, visibility: 'vecinos' }).visibility).toBe('private');
  });

  it('las obras de una lista salen en el orden de sus posiciones', () => {
    const row: ListRow = {
      id: 'l1',
      owner_id: 'u1',
      title: 'Mi lista',
      description: '',
      visibility: 'public',
      created_at: '2026-12-07T10:00:00Z',
      list_items: [
        { work_id: 'w2', position: 2 },
        { work_id: 'w1', position: 1 },
      ],
    };
    expect(listFromRow(row).workIds).toEqual(['w1', 'w2']);
    expect(listFromRow({ ...row, list_items: undefined }).workIds).toEqual([]);
  });
});
