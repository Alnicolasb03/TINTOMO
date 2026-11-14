/** Tipos del primer catálogo real. Un registro describe una OBRA, no una edición. */

export type Tradition =
  | 'comic_us'
  | 'bande_dessinee'
  | 'comic_spanish'
  | 'fumetto'
  | 'comic_british'
  | 'comic_latin_american'
  | 'comic_other'
  | 'manga'
  | 'manhwa'
  | 'manhua';

export type Demography = 'shonen' | 'seinen' | 'shojo' | 'josei' | 'kodomo';

export type CreditRole =
  | 'creator'
  | 'writer'
  | 'artist'
  | 'penciller'
  | 'inker'
  | 'colorist'
  | 'letterer'
  | 'cover_artist'
  | 'original_story'
  | 'translator'
  | 'editor';

export type PublicationKind =
  | 'issue'
  | 'volume'
  | 'album'
  | 'one_shot'
  | 'graphic_novel'
  | 'integral'
  | 'omnibus'
  | 'anthology'
  | 'digital_episode';

/** Los cinco formatos sembrados en `public.edition_formats`. */
export type EditionFormat = 'hardcover' | 'paperback' | 'paperback_flaps' | 'staple' | 'digital';

export type WorkStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled';

export type TitleKind = 'original' | 'localized' | 'alternative' | 'romanized';

/** Identificador de `public.metadata_sources`. */
export type SourceId = 'tintomo-editorial' | 'wikidata' | 'openlibrary' | 'gcd' | 'metron';

export interface Evidence {
  /** URL consultada. No se copia su contenido: solo se registra la procedencia. */
  readonly url: string;
  readonly checkedOn: string;
  /** Campos que esa página sostiene. */
  readonly observed: readonly string[];
}

export interface TitleEntry {
  readonly title: string;
  readonly languageCode: string;
  readonly kind: TitleKind;
  readonly isPrimary?: boolean;
}

export interface CreditEntry {
  readonly name: string;
  readonly role: CreditRole;
  /** Nombre en su escritura original, cuando se conoce. */
  readonly nativeName?: string;
  readonly countryCode?: string;
  /** QID de Wikidata de la persona, verificado. */
  readonly wikidata?: string;
}

/** Edición española concreta. Solo si está verificada; nunca inventada. */
export interface SpanishEdition {
  /** Referencia de la muestra de CAT-01, p. ej. «MAN-001». */
  readonly sampleId: string;
  readonly publisher: string;
  readonly publicationKind: PublicationKind;
  readonly numberLabel: string | null;
  readonly numberSort: number | null;
  /**
   * Título de la SERIE española, que no es el del tomo: la serie es
   * «Marvel Essentials» y el tomo es «Marvel Essentials 34. Increíbles
   * Spiderman y Lobezno».
   */
  readonly seriesTitle?: string;
  /** Título del tomo o número concreto. */
  readonly title: string;
  readonly year: number | null;
  readonly isbn13: string | null;
  /** ISBN-10 tal como lo publica la fuente. No se convierte a 13 por nuestra cuenta. */
  readonly isbn10?: string | null;
  readonly format: EditionFormat | null;
  readonly editionLabel: string | null;
  readonly isReissue: boolean | null;
  readonly evidence: readonly Evidence[];
}

export interface WorkRecord {
  /** Clave natural estable del importador. Genera el UUID; nunca cambia. */
  readonly key: string;
  readonly canonicalTitle: string;
  readonly originalLanguage: string;
  readonly countryOfOrigin: string;
  /** Año de la primera publicación de la obra original. Null si no se ha verificado. */
  readonly firstPublishedYear: number | null;
  readonly status: WorkStatus | null;
  readonly titles: readonly TitleEntry[];
  readonly credits: readonly CreditEntry[];
  /** Editorial de la publicación ORIGINAL, no la española. */
  readonly originalPublisher: string | null;
  readonly tradition: Tradition;
  readonly demography: Demography | null;
  readonly genres: readonly string[];
  /** QID de Wikidata de la obra, verificado contra su API. */
  readonly wikidata: string | null;
  /** Procedencia por campo: qué fuente sostiene cada dato. */
  readonly provenance: Readonly<Record<string, SourceId>>;
  readonly evidence: readonly Evidence[];
  readonly spanishEdition: SpanishEdition | null;
  readonly notes?: string;
}

export interface Dataset {
  readonly version: string;
  readonly generatedOn: string;
  readonly works: readonly WorkRecord[];
}

export interface ValidationIssue {
  readonly workKey: string;
  readonly field: string;
  readonly severity: 'error' | 'warning';
  readonly message: string;
}
