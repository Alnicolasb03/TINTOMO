import { byId } from '@/domain/catalog';
import { copiesOf, readingLogsOf, wishlistOf } from '@/domain/library';
import { canView, type Visibility } from '@/domain/visibility';
import { isFollowing, type SocialSource } from '@/domain/social';
import { DEFAULT_SECTIONS, sectionOf } from '@/domain/taxonomy';
import type { ReadingLogInput, Repositories } from '@/data/repositories/types';

/**
 * Implementación en memoria sobre los datos demo. Reproduce lo que hará el servidor:
 * la persona de la sesión solo escribe lo suyo y lee lo que su visibilidad permite.
 * No persiste nada.
 */
export function createDemoRepositories(initial: SocialSource, viewerId: string): Repositories {
  let data = initial;
  const visible = (ownerId: string, level: Visibility) => canView(viewerId, ownerId, level);

  return {
    catalog: {
      async listWorks(filter) {
        return data.works.filter((work) => !filter?.section || sectionOf(work) === filter.section);
      },
      /** Los datos demo no tienen catálogo detrás: las secciones son las de serie. */
      async listSections() {
        return [...DEFAULT_SECTIONS];
      },
      async getWork(id) {
        return byId(data.works).get(id) ?? null;
      },
      async worksByIds(ids) {
        return data.works.filter((work) => ids.includes(work.id));
      },
      async editionsOfWork(workId) {
        return data.editions.filter((edition) => edition.workIds.includes(workId));
      },
      async editionsByIds(ids) {
        return data.editions.filter((edition) => ids.includes(edition.id));
      },
    },
    library: {
      async myReadingLogs() {
        return readingLogsOf(data, viewerId);
      },
      async myCopies() {
        return copiesOf(data, viewerId);
      },
      async myWishlist() {
        return wishlistOf(data, viewerId);
      },
      async saveReadingLog(input: ReadingLogInput) {
        const existing = data.readingLogs.find((log) => log.userId === viewerId && log.workId === input.workId);
        const log = { id: existing?.id ?? `rl-${Date.now()}`, userId: viewerId, ...input };
        data = {
          ...data,
          readingLogs: existing ? data.readingLogs.map((item) => (item.id === existing.id ? log : item)) : [...data.readingLogs, log],
        };
        return log;
      },
      async removeReadingLogs(workId: string) {
        const mine = data.readingLogs.filter((log) => log.userId === viewerId && log.workId === workId);
        data = { ...data, readingLogs: data.readingLogs.filter((log) => !mine.includes(log)) };
        return mine.length;
      },
      async saveCopy(input) {
        const existing = input.id ? data.copies.find((copy) => copy.id === input.id && copy.userId === viewerId) : undefined;
        const copy = {
          id: existing?.id ?? `cp-${Date.now()}`,
          userId: viewerId,
          editionId: input.editionId,
          medium: input.medium,
          note: input.note?.trim() ? input.note.trim() : null,
        };
        data = {
          ...data,
          copies: existing ? data.copies.map((item) => (item.id === existing.id ? copy : item)) : [...data.copies, copy],
        };
        return copy;
      },
      async removeCopy(id) {
        data = { ...data, copies: data.copies.filter((copy) => !(copy.id === id && copy.userId === viewerId)) };
      },
      async addWishlistEntry(workId, editionId) {
        const entry = { id: `wl-${Date.now()}`, userId: viewerId, workId, editionId };
        data = { ...data, wishlist: [...data.wishlist, entry] };
        return entry;
      },
      async removeWishlistEntry(id) {
        data = { ...data, wishlist: data.wishlist.filter((entry) => !(entry.id === id && entry.userId === viewerId)) };
      },
      async visibleCopiesOf(userId) {
        const owner = data.profiles.find((profile) => profile.id === userId);
        if (!owner || !visible(userId, owner.collectionVisibility)) return [];
        // Las notas de un ejemplar ajeno nunca salen, como en copy_notes.
        return copiesOf(data, userId).map((copy) => (userId === viewerId ? copy : { ...copy, note: null }));
      },
    },
    social: {
      async profileByHandle(handle) {
        return data.profiles.find((profile) => profile.handle === handle) ?? null;
      },
      async publicReviewsOfWork(workId) {
        return data.reviews.filter((review) => review.workId === workId && visible(review.authorId, review.visibility));
      },
      async listById(id) {
        const list = data.lists.find((item) => item.id === id);
        return list && visible(list.ownerId, list.visibility) ? list : null;
      },
      async follow(userId) {
        if (userId === viewerId || isFollowing(data, viewerId, userId)) return;
        data = { ...data, follows: [...data.follows, { followerId: viewerId, followeeId: userId }] };
      },
      async unfollow(userId) {
        data = {
          ...data,
          follows: data.follows.filter((item) => !(item.followerId === viewerId && item.followeeId === userId)),
        };
      },
    },
  };
}

