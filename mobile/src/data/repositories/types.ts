import type { Edition, Work } from '@/domain/catalog';
import type { Copy, ReadingLog, ReadingStatus, WishlistEntry } from '@/domain/library';
import type { ReadingList, Review, UserProfile } from '@/domain/social';
import type { CatalogSection, SectionKey } from '@/domain/taxonomy';
import type { Visibility } from '@/domain/visibility';
import type { InkName } from '@/theme/tokens';

/**
 * Contratos de acceso a datos. Las pantallas dependerán de estas interfaces, no de dónde
 * vienen los datos: hoy de la demo en memoria, mañana de Supabase (DATA-02).
 * Todo es asíncrono porque la implementación real lo será.
 *
 * Regla: la seguridad la decide el servidor (RLS). Estas interfaces nunca reciben el id de
 * quien mira para filtrar permisos: lo sabe la sesión.
 */
export interface CatalogRepository {
  listWorks(filter?: { section?: SectionKey }): Promise<Work[]>;
  /** Las secciones visibles del catálogo, con su etiqueta y sus tradiciones. */
  listSections(): Promise<CatalogSection[]>;
  getWork(id: string): Promise<Work | null>;
  /** Varias obras de una vez (las de mis lecturas), sin cargar el catálogo entero. */
  worksByIds(ids: readonly string[]): Promise<Work[]>;
  editionsOfWork(workId: string): Promise<Edition[]>;
  editionsByIds(ids: readonly string[]): Promise<Edition[]>;
}

export interface CopyInput {
  /** Sin `id` se crea uno nuevo. */
  id?: string;
  editionId: string;
  medium: Copy['medium'];
  note?: string | null;
}

export interface ReadingLogInput {
  workId: string;
  status: ReadingStatus;
  progress: ReadingLog['progress'];
  visibility: Visibility;
}

export interface LibraryRepository {
  /** Lo propio de la sesión. */
  myReadingLogs(): Promise<ReadingLog[]>;
  myCopies(): Promise<Copy[]>;
  myWishlist(): Promise<WishlistEntry[]>;
  saveReadingLog(input: ReadingLogInput): Promise<ReadingLog>;
  /** Quita de la cuenta las lecturas de una obra. Devuelve cuántas se quitaron. */
  removeReadingLogs(workId: string): Promise<number>;
  /** Crea el ejemplar si no lleva `id`, y lo cambia si lo lleva. */
  saveCopy(input: CopyInput): Promise<Copy>;
  removeCopy(id: string): Promise<void>;
  /** `editionId` null: quiere la obra en cualquier edición. */
  addWishlistEntry(workId: string, editionId: string | null): Promise<WishlistEntry>;
  removeWishlistEntry(id: string): Promise<void>;
  /** Lo que otra persona permite ver; el servidor filtra. */
  visibleCopiesOf(userId: string): Promise<Copy[]>;
}

/** Lo que la persona puede cambiar de su propio perfil. Todo opcional: se cambia lo que se manda. */
export interface ProfileInput {
  handle?: string;
  displayName?: string;
  bio?: string;
  ink?: InkName;
  showHeader?: boolean;
  favoritesVisibility?: Visibility;
  collectionVisibility?: Visibility;
  isPublic?: boolean;
}

/** Cifras de lectura de una cuenta, contadas por el servidor, no estimadas aquí. */
export interface ProfileStats {
  finished: number;
  reading: number;
  reviews: number;
  /** Media de las propias reseñas puntuadas; null si no hay ninguna. */
  averageRating: number | null;
}

/**
 * El perfil propio: leerlo, cambiarlo y elegir las cinco favoritas.
 *
 * Las favoritas se guardan con `set_favorite_works`, que borra y reescribe la lista
 * entera dentro de una transacción: así no hay un instante con tres favoritas a medias
 * ni dos obras peleando por la misma posición.
 */
export interface ProfileRepository {
  myProfile(): Promise<UserProfile>;
  saveProfile(input: ProfileInput): Promise<UserProfile>;
  setFavorites(workIds: readonly string[]): Promise<string[]>;
  myStats(): Promise<ProfileStats>;
}

export interface SocialRepository {
  profileByHandle(handle: string): Promise<UserProfile | null>;
  publicReviewsOfWork(workId: string): Promise<Review[]>;
  listById(id: string): Promise<ReadingList | null>;
  follow(userId: string): Promise<void>;
  unfollow(userId: string): Promise<void>;
}

export interface Repositories {
  catalog: CatalogRepository;
  library: LibraryRepository;
  social: SocialRepository;
}
