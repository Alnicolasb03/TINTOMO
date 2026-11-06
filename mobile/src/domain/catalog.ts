import type { InkName } from '@/theme/tokens';

/**
 * Identidad bibliográfica. El modelo completo está en docs/CAT_01_MODELO_DATOS.md.
 * Una obra no es una edición: una edición puede recopilar varias obras.
 */
export type FormatKey = 'manga' | 'us' | 'eu' | 'graphicNovel';

export interface Work {
  id: string;
  title: string;
  creators: readonly string[];
  format: FormatKey;
  ink: InkName;
  /** Tomos publicados, cuando la obra es una serie. */
  volumes: number | null;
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
