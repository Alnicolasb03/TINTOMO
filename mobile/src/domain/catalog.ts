import type { InkName } from '@/theme/tokens';

/**
 * Identidad bibliográfica. El modelo completo está en docs/DATA_01_MODELO_RELACIONAL.md.
 * Una obra no es una edición: una edición puede recopilar varias obras.
 */

/**
 * Portada enlazada: la imagen la sirve un tercero y la app solo la muestra.
 * Nunca se descarga ni se guarda. Derechos y límites en docs/COVER_RIGHTS.md.
 */
export interface LinkedCover {
  /** URL https de la imagen, servida por quien la aloja. */
  url: string;
  width: number;
  height: number;
  /** Texto alternativo, tal como lo guarda el catálogo. */
  alt: string;
}

export interface Work {
  id: string;
  title: string;
  creators: readonly string[];
  /** Slug del esquema `tradition` (manga, comic_us, bande_dessinee...). Texto: lo define el catálogo. */
  tradition: string;
  /** Slugs del esquema `work_format` (novela_grafica, webtoon...). */
  workFormats: readonly string[];
  ink: InkName;
  /** Tomos publicados, cuando la obra es una serie. */
  volumes: number | null;
  /** Portada aprobada con derechos documentados, si la hay. */
  cover: LinkedCover | null;
}

export type Binding = 'hardcover' | 'paperback' | 'digital';

export interface Edition {
  id: string;
  /** Más de una obra indica un recopilatorio. */
  workIds: readonly string[];
  title: string;
  publisher: string;
  year: number;
  binding: Binding;
  /** Identificador externo, nunca primario. Los datos demo no inventan ISBN. */
  isbn: string | null;
}

export function byId<T extends { id: string }>(items: readonly T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}
