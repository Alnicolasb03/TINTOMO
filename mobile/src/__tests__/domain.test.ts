import { sectionOf, SECTION_TRADITIONS } from '@/domain/taxonomy';
import { demoDataset as data, DEMO_VIEWER_ID as ME } from '@/data/demo';
import {
  countByStatus,
  filterReadings,
  ownsWork,
  progressRatio,
  readingLogsOf,
  readingOf,
  wantsWork,
  worksOfCopy,
} from '@/domain/library';
import {
  addFavorite,
  canViewCollection,
  exploreFeed,
  favoriteWorks,
  followingFeed,
  MAX_FAVORITES,
  moveFavorite,
  readerStats,
  removeFavorite,
  visibleActivity,
  visibleLists,
  visibleReviews,
  type SocialSource,
} from '@/domain/social';
import { canView } from '@/domain/visibility';

describe('integridad de los datos demo', () => {
  it('todas las referencias apuntan a registros existentes', () => {
    const works = new Set(data.works.map((item) => item.id));
    const editions = new Set(data.editions.map((item) => item.id));
    const users = new Set(data.profiles.map((item) => item.id));
    for (const log of data.readingLogs) {
      expect(works.has(log.workId) && users.has(log.userId)).toBe(true);
    }
    for (const copy of data.copies) {
      expect(editions.has(copy.editionId) && users.has(copy.userId)).toBe(true);
    }
    for (const edition of data.editions) {
      expect(edition.workIds.every((id) => works.has(id))).toBe(true);
    }
    for (const review of data.reviews) {
      expect(works.has(review.workId) && users.has(review.authorId)).toBe(true);
    }
    for (const list of data.lists) {
      expect(list.workIds.every((id) => works.has(id)) && users.has(list.ownerId)).toBe(true);
    }
    for (const profile of data.profiles) {
      expect(profile.favoriteWorkIds.every((id) => works.has(id))).toBe(true);
      expect(profile.favoriteWorkIds.length).toBeLessThanOrEqual(MAX_FAVORITES);
    }
  });

  it('los identificadores públicos son únicos', () => {
    expect(new Set(data.profiles.map((item) => item.handle)).size).toBe(data.profiles.length);
  });
});

describe('lectura y propiedad son independientes', () => {
  it('una obra puede estar leída sin poseerse', () => {
    expect(readingOf(data, ME, 'd9')?.status).toBe('finished');
    expect(ownsWork(data, ME, 'd9')).toBe(false);
  });

  it('una obra puede poseerse sin registro de lectura', () => {
    expect(ownsWork(data, ME, 'd7')).toBe(true);
    expect(readingOf(data, ME, 'd7')).toBeNull();
  });

  it('pendiente de leer y deseado adquirir son datos distintos', () => {
    expect(readingOf(data, ME, 'd6')?.status).toBe('pending');
    expect(wantsWork(data, ME, 'd6')).toBe(false);
    expect(wantsWork(data, ME, 'd12')).toBe(true);
    expect(readingOf(data, ME, 'd12')).toBeNull();
    expect(readingOf(data, ME, 'd10')?.status).toBe('pending');
    expect(wantsWork(data, ME, 'd10')).toBe(true);
  });

  it('un recopilatorio da propiedad de varias obras con un solo ejemplar', () => {
    const copy = data.copies.find((item) => item.id === 'c3');
    expect(copy && worksOfCopy(data, copy).map((work) => work.id)).toEqual(['d2', 'd5']);
  });
});

describe('filtros y progreso', () => {
  const logs = readingLogsOf(data, ME);

  it('cubren los cinco estados', () => {
    expect(countByStatus(logs)).toEqual({ all: 9, finished: 3, reading: 2, pending: 2, paused: 1, abandoned: 1 });
  });

  it('combinan estado y sección', () => {
    expect(filterReadings(logs, data.works, 'pending', 'manga')).toHaveLength(2);
    expect(filterReadings(logs, data.works, 'pending', 'comics')).toHaveLength(0);
  });
});

describe('secciones del catálogo', () => {
  const logs = readingLogsOf(data, ME);

  it('Cómics agrupa tradiciones distintas; origen y formato siguen siendo metadatos', () => {
    const comics = data.works.filter((work) => sectionOf(work) === 'comics');
    expect(new Set(comics.map((work) => work.tradition))).toEqual(new Set(['comic_spanish', 'comic_us', 'bande_dessinee']));
    expect(comics.filter((work) => work.workFormats.includes('novela_grafica'))).toHaveLength(3);
    expect(data.works.filter((work) => sectionOf(work) === 'manga')).toHaveLength(3);
  });

  it('manhwa y manhua no se clasifican como manga: tienen sección propia', () => {
    expect(sectionOf({ tradition: 'manhwa' })).toBe('manhwa_manhua');
    expect(sectionOf({ tradition: 'manhua' })).toBe('manhwa_manhua');
    expect(sectionOf({ tradition: 'manga' })).toBe('manga');
  });

  it('coinciden con las reglas de la base de datos', () => {
    const { readFileSync } = jest.requireActual<{ readFileSync: (path: string, encoding: string) => string }>('fs');
    const sql = readFileSync('../supabase/migrations/20261109000800_reference_data.sql', 'utf8');
    const comicsRule = sql.match(/select 'comics', id from public\.taxonomy_terms\s+where scheme_id = 'tradition' and slug in \(([^)]*)\)/);
    const slugs = comicsRule?.[1]?.match(/'([a-z_]+)'/g)?.map((value) => value.slice(1, -1));
    expect(slugs).toEqual([...SECTION_TRADITIONS.comics]);
    const manhwaRule = sql.match(/select 'manhwa_manhua', id from public\.taxonomy_terms\s+where scheme_id = 'tradition' and slug in \(([^)]*)\)/);
    const manhwaSlugs = manhwaRule?.[1]?.match(/'([a-z_]+)'/g)?.map((value) => value.slice(1, -1));
    expect(manhwaSlugs).toEqual([...SECTION_TRADITIONS.manhwa_manhua]);
  });

  it('calculan el progreso', () => {
    const reading = logs.find((log) => log.id === 'rl1');
    const finished = logs.find((log) => log.id === 'rl3');
    expect(reading && progressRatio(reading)).toBeCloseTo(1 / 3);
    expect(finished && progressRatio(finished)).toBe(1);
  });
});

describe('visibilidad', () => {
  it('el propietario lo ve todo', () => {
    expect(canView('a', 'a', 'private')).toBe(true);
    expect(canView('a', 'a', 'followers')).toBe(true);
  });

  it('otra persona solo ve lo público; seguidores se oculta hasta tener permisos', () => {
    expect(canView('b', 'a', 'public')).toBe(true);
    expect(canView('b', 'a', 'private')).toBe(false);
    expect(canView('b', 'a', 'followers')).toBe(false);
  });

  it('Explorar solo contiene lo público, aunque sea propio', () => {
    const { reviews, lists } = exploreFeed(data);
    expect(reviews.every((item) => item.visibility === 'public')).toBe(true);
    expect(lists.every((item) => item.visibility === 'public')).toBe(true);
    expect(reviews.some((item) => item.id === 'r2')).toBe(false);
  });

  it('Siguiendo excluye lo privado, lo de seguidores y a quien no se sigue', () => {
    const ids = followingFeed(data, ME).map((event) => event.id);
    expect(ids).toEqual(expect.arrayContaining(['a1', 'a2', 'a3', 'a4', 'a5']));
    for (const hidden of ['a6', 'a7', 'a8', 'a9', 'a10', 'a11']) expect(ids).not.toContain(hidden);
  });

  it('un evento público no filtra una reseña que pasó a ser privada', () => {
    const changed: SocialSource = {
      ...data,
      reviews: data.reviews.map((item) => (item.id === 'r3' ? { ...item, visibility: 'private' } : item)),
    };
    expect(followingFeed(changed, ME).map((event) => event.id)).not.toContain('a1');
  });

  it('ningún registro de lectura o ejemplar privado genera actividad', () => {
    const hiddenLogs = data.readingLogs.filter((log) => log.visibility === 'private' && log.userId === ME);
    const shared = data.activity.filter(
      (event) => event.actorId === ME && 'workId' in event && hiddenLogs.some((log) => log.workId === event.workId),
    );
    expect(shared).toHaveLength(0);
  });

  it('las vistas de perfil ajeno no incluyen lo privado', () => {
    expect(visibleReviews(data, ME, 'u2').map((item) => item.id)).toEqual(['r3']);
    expect(visibleLists(data, ME, 'u2').map((item) => item.id)).toEqual(['l3']);
    expect(visibleActivity(data, ME, 'u2').map((item) => item.id)).not.toContain('a6');
  });

  it('las estadísticas ajenas no revelan lecturas privadas', () => {
    expect(readerStats(data, ME, 'u2').finished).toBe(2);
    expect(readerStats(data, 'u2', 'u2').finished).toBe(3);
  });

  it('la colección depende de la preferencia de su dueño', () => {
    const bruno = data.profiles.find((item) => item.id === 'u2');
    const leo = data.profiles.find((item) => item.id === 'u3');
    expect(bruno && canViewCollection(bruno, ME)).toBe(true);
    expect(leo && canViewCollection(leo, ME)).toBe(false);
    expect(leo && canViewCollection(leo, 'u3')).toBe(true);
  });
});

describe('favoritos', () => {
  it('no admite más de cinco ni repetidos', () => {
    const five = ['a', 'b', 'c', 'd', 'e'];
    expect(addFavorite(five, 'f')).toEqual(five);
    expect(addFavorite(['a'], 'a')).toEqual(['a']);
    expect(addFavorite(['a'], 'b')).toEqual(['a', 'b']);
  });

  it('se reordenan y se quitan a mano', () => {
    expect(moveFavorite(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveFavorite(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
    expect(removeFavorite(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('son obras en el orden elegido', () => {
    const me = data.profiles.find((item) => item.id === ME);
    expect(me && favoriteWorks(data, me).map((work) => work.id)).toEqual(['d1', 'd3', 'd9', 'd2', 'd7']);
  });
});
