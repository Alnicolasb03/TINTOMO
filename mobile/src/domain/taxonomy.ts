import type { Work } from '@/domain/catalog';

/**
 * Secciones del catálogo que muestra la interfaz. En la base de datos son filas de
 * `catalog_sections` con reglas en `catalog_section_terms` (ver docs/PRODUCT_03_TAXONOMIAS.md);
 * aquí se reproduce la regla para los datos demo hasta que lleguen del repositorio.
 */
export type SectionKey = 'comics' | 'manga' | 'manhwa_manhua';

export const SECTIONS: readonly SectionKey[] = ['comics', 'manga', 'manhwa_manhua'];

/**
 * Tradiciones editoriales de cada sección. **Manhwa y manhua no son manga**: tienen
 * sección propia, visible desde DEMO-01 etapa D.
 *
 * Esto es el reflejo de `catalog_sections` y `catalog_section_terms` para los datos
 * demo y para cuando no hay catálogo cargado. La versión de verdad la trae el
 * repositorio con `listSections()`, y una prueba comprueba que no se separen.
 */
export const SECTION_TRADITIONS: Readonly<Record<SectionKey, readonly string[]>> = {
  comics: ['comic_us', 'bande_dessinee', 'comic_spanish', 'fumetto', 'comic_british', 'comic_latin_american', 'comic_other'],
  manga: ['manga'],
  manhwa_manhua: ['manhwa', 'manhua'],
};

/** Etiquetas por omisión. Las de verdad están en `catalog_section_labels`. */
export const SECTION_LABELS: Readonly<Record<SectionKey, string>> = {
  comics: 'Cómics',
  manga: 'Manga',
  manhwa_manhua: 'Manhwa y manhua',
};

/** Sección de una obra; null si su tradición no está en ninguna sección visible. */
export function sectionOf(work: Pick<Work, 'tradition'>): SectionKey | null {
  return SECTIONS.find((section) => SECTION_TRADITIONS[section].includes(work.tradition)) ?? null;
}

/**
 * Sección tal como la define el catálogo: identificador, etiqueta en el idioma
 * pedido y las tradiciones que la componen. Cambiar qué entra en «Cómics» o
 * sacar una sección a la luz es cambiar datos, no código.
 */
export interface CatalogSection {
  id: string;
  label: string;
  traditions: readonly string[];
}

/** Las secciones por omisión, cuando no hay catálogo cargado (datos demo). */
export const DEFAULT_SECTIONS: readonly CatalogSection[] = SECTIONS.map((id) => ({
  id,
  label: SECTION_LABELS[id],
  traditions: SECTION_TRADITIONS[id],
}));

/** Sección de una obra dentro de una lista concreta de secciones. */
export function sectionOfIn(
  work: Pick<Work, 'tradition'>,
  sections: readonly CatalogSection[],
): CatalogSection | null {
  return sections.find((section) => section.traditions.includes(work.tradition)) ?? null;
}
