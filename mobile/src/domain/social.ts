import type { Work } from '@/domain/catalog';
import type { LibrarySource } from '@/domain/library';
import { canView, type Visibility } from '@/domain/visibility';
import type { InkName } from '@/theme/tokens';

export const MAX_FAVORITES = 5;

export interface UserProfile {
  id: string;
  /** Único y sin @. */
  handle: string;
  displayName: string;
  bio: string;
  ink: InkName;
  showHeader: boolean;
  /** Obras, no ediciones, en el orden que elige la persona. */
  favoriteWorkIds: readonly string[];
  collectionVisibility: Visibility;
  /** El escaparate que la persona elige enseñar: público por omisión. */
  favoritesVisibility: Visibility;
  /**
   * Un perfil privado no lo ve quien no ha entrado, y lo marcado como «público»
   * dentro de él solo lo ven sus seguidores autorizados. Lo decide `private.can_view`
   * en el servidor; aquí solo se enseña y se cambia.
   */
  isPublic: boolean;
}

/** Seguir es unilateral: no hay solicitudes de amistad recíprocas. */
export interface Follow {
  followerId: string;
  followeeId: string;
}

export interface Review {
  id: string;
  authorId: string;
  workId: string;
  /** De 0,5 a 5 en medios puntos. Null si solo hay texto: el esquema admite una reseña sin nota. */
  rating: number | null;
  body: string;
  hasSpoilers: boolean;
  visibility: Visibility;
  createdOn: string;
}

export interface ReadingList {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  workIds: readonly string[];
  visibility: Visibility;
  createdOn: string;
}

/**
 * Una publicación social existe solo si alguien la comparte. Nada en la app crea actividad
 * a partir de registros de lectura o de ejemplares.
 */
export type ActivityEvent = {
  id: string;
  actorId: string;
  visibility: Visibility;
  createdOn: string;
} & (
  | { type: 'review'; reviewId: string }
  | { type: 'list'; listId: string }
  | { type: 'finished'; workId: string }
  | { type: 'rated'; workId: string; rating: number }
);

export interface SocialSource extends LibrarySource {
  profiles: readonly UserProfile[];
  follows: readonly Follow[];
  reviews: readonly Review[];
  lists: readonly ReadingList[];
  activity: readonly ActivityEvent[];
}

const newestFirst = <T extends { createdOn: string }>(items: readonly T[]) =>
  [...items].sort((a, b) => b.createdOn.localeCompare(a.createdOn));

export function followingIds(source: SocialSource, userId: string): string[] {
  return source.follows.filter((item) => item.followerId === userId).map((item) => item.followeeId);
}

export function followerIds(source: SocialSource, userId: string): string[] {
  return source.follows.filter((item) => item.followeeId === userId).map((item) => item.followerId);
}

export function isFollowing(source: SocialSource, followerId: string, followeeId: string): boolean {
  return source.follows.some((item) => item.followerId === followerId && item.followeeId === followeeId);
}

export function visibleReviews(source: SocialSource, viewerId: string, authorId: string): Review[] {
  return newestFirst(
    source.reviews.filter(
      (review) => review.authorId === authorId && canView(viewerId, authorId, review.visibility),
    ),
  );
}

export function visibleLists(source: SocialSource, viewerId: string, ownerId: string): ReadingList[] {
  return newestFirst(
    source.lists.filter((list) => list.ownerId === ownerId && canView(viewerId, ownerId, list.visibility)),
  );
}

/** Un evento público no debe filtrar una reseña o lista que después se hizo privada. */
function canViewEvent(source: SocialSource, viewerId: string, event: ActivityEvent): boolean {
  if (!canView(viewerId, event.actorId, event.visibility)) return false;
  if (event.type === 'review') {
    const review = source.reviews.find((item) => item.id === event.reviewId);
    return review ? canView(viewerId, review.authorId, review.visibility) : false;
  }
  if (event.type === 'list') {
    const list = source.lists.find((item) => item.id === event.listId);
    return list ? canView(viewerId, list.ownerId, list.visibility) : false;
  }
  return true;
}

export function visibleActivity(source: SocialSource, viewerId: string, actorId: string): ActivityEvent[] {
  return newestFirst(
    source.activity.filter((event) => event.actorId === actorId && canViewEvent(source, viewerId, event)),
  );
}

/** Siguiendo: lo compartido por las personas a las que sigue quien mira. */
export function followingFeed(source: SocialSource, viewerId: string): ActivityEvent[] {
  const followed = new Set(followingIds(source, viewerId));
  return newestFirst(
    source.activity.filter((event) => followed.has(event.actorId) && canViewEvent(source, viewerId, event)),
  );
}

/** Explorar: solo contenido público, aunque sea de quien mira. */
export function exploreFeed(source: SocialSource) {
  return {
    reviews: newestFirst(source.reviews.filter((review) => review.visibility === 'public')),
    lists: newestFirst(source.lists.filter((list) => list.visibility === 'public')),
  };
}

export interface ReaderStats {
  finished: number;
  reading: number;
  reviews: number;
  averageRating: number | null;
}

/** Las estadísticas solo cuentan lo que quien mira puede ver: un total también revela. */
export function readerStats(source: SocialSource, viewerId: string, ownerId: string): ReaderStats {
  const logs = source.readingLogs.filter(
    (log) => log.userId === ownerId && canView(viewerId, ownerId, log.visibility),
  );
  const reviews = visibleReviews(source, viewerId, ownerId);
  return {
    finished: logs.filter((log) => log.status === 'finished').length,
    reading: logs.filter((log) => log.status === 'reading').length,
    reviews: reviews.length,
    averageRating: average(reviews.flatMap((item) => (item.rating === null ? [] : [item.rating]))),
  };
}

/** Media de las puntuaciones dadas, a un decimal; null si nadie puntuó. */
export function average(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function canViewCollection(profile: UserProfile, viewerId: string): boolean {
  return canView(viewerId, profile.id, profile.collectionVisibility);
}

export function favoriteWorks(source: SocialSource, profile: UserProfile): Work[] {
  return profile.favoriteWorkIds.slice(0, MAX_FAVORITES).flatMap((id) => {
    const work = source.works.find((item) => item.id === id);
    return work ? [work] : [];
  });
}

export function addFavorite(ids: readonly string[], workId: string): readonly string[] {
  return ids.includes(workId) || ids.length >= MAX_FAVORITES ? ids : [...ids, workId];
}

export function removeFavorite(ids: readonly string[], workId: string): readonly string[] {
  return ids.filter((id) => id !== workId);
}

export function moveFavorite(ids: readonly string[], index: number, delta: -1 | 1): readonly string[] {
  const target = index + delta;
  const first = ids[index];
  const second = ids[target];
  if (first === undefined || second === undefined) return ids;
  const next = [...ids];
  next[index] = second;
  next[target] = first;
  return next;
}
