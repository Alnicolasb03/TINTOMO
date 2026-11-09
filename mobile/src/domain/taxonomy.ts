import type { Work } from '@/domain/catalog';

/**
 * Secciones del catálogo que muestra la interfaz. En la base de datos son filas de
 * `catalog_sections` con reglas en `catalog_section_terms` (ver docs/PRODUCT_03_TAXONOMIAS.md);
 * aquí se reproduce la regla para los datos demo hasta que lleguen del repositorio.
 */
export type SectionKey = 'comics' | 'manga';

export const SECTIONS: readonly SectionKey[] = ['comics', 'manga'];

/** Tradiciones editoriales de cada sección. Manhwa y manhua no son manga: van aparte. */
export const SECTION_TRADITIONS: Readonly<Record<SectionKey, readonly string[]>> = {
  comics: ['comic_us', 'bande_dessinee', 'comic_spanish', 'fumetto', 'comic_british', 'comic_latin_american', 'comic_other'],
  manga: ['manga'],
};

/** Sección de una obra; null si su tradición aún no tiene sección visible (manhwa, manhua). */
export function sectionOf(work: Pick<Work, 'tradition'>): SectionKey | null {
  return SECTIONS.find((section) => SECTION_TRADITIONS[section].includes(work.tradition)) ?? null;
}
