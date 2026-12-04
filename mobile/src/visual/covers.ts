/**
 * Portadas enlazadas: el interruptor y las condiciones de uso.
 *
 * La app **no descarga ni guarda ninguna portada ajena**. Pide la imagen a
 * quien la sirve y la pinta; lo único que viaja con la app es la URL, que
 * vive en el catálogo, no en el código.
 *
 * La investigación de derechos, las fuentes y los límites están en
 * `docs/COVER_RIGHTS.md`. Lo esencial:
 *
 * - Open Library invita expresamente a mostrar portadas enlazadas desde
 *   `covers.openlibrary.org` en páginas públicas, y agradece un enlace de
 *   cortesía. Eso es lo que hace `COVER_CREDIT`.
 * - **No concede licencia sobre las imágenes**, y avisa de que puede haber
 *   problemas de derechos en algunas aportaciones. El amparo depende de que
 *   esto sea una demo sin ánimo de lucro.
 * - Si TINTOMO deja de ser una demo sin ánimo de lucro, esto se revisa desde
 *   cero. Mientras tanto, `SHOW_LINKED_COVERS = false` lo apaga todo de golpe:
 *   la app vuelve a la cubierta tipográfica sin tocar la base de datos.
 */

/** Apagar esto retira todas las portadas ajenas en el acto. */
export const SHOW_LINKED_COVERS = true;

/** Host del que la app acepta portadas enlazadas. Cualquier otro se ignora. */
export const ALLOWED_COVER_HOSTS: readonly string[] = ['covers.openlibrary.org'];

/**
 * Una URL de portada vale solo si es https y viene de un host conocido. El
 * catálogo lo decide el servidor, pero la app no muestra lo que no reconoce.
 */
export function isAllowedCoverUrl(url: string): boolean {
  if (!url.startsWith('https://')) return false;
  const host = url.slice('https://'.length).split('/')[0]?.toLowerCase() ?? '';
  return ALLOWED_COVER_HOSTS.includes(host);
}

/** Enlace de cortesía que pide Open Library, para la ficha de la obra. */
export const COVER_CREDIT = {
  label: 'Portada: Open Library',
  url: 'https://openlibrary.org',
} as const;
