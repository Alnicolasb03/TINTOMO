/**
 * - public: cualquier persona.
 * - followers: solo seguidores autorizados. Requiere permisos de acceso que aún no existen,
 *   así que hoy solo lo ve su autor: ante la duda, se oculta.
 * - private: solo su autor.
 * Véase docs/UX_01_MODELO_SOCIAL.md.
 */
export type Visibility = 'public' | 'followers' | 'private';

/** Opciones que el prototipo permite elegir. */
export const SELECTABLE_VISIBILITY: readonly Visibility[] = ['public', 'private'];

export function canView(viewerId: string, ownerId: string, visibility: Visibility): boolean {
  if (viewerId === ownerId) return true;
  return visibility === 'public';
}
