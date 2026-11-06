import type { ImageSourcePropType } from 'react-native';

export type ArtRole = 'cover' | 'banner' | 'avatar';

/** `licensed`: derechos documentados. `ai-generated` y `own`: arte original. */
export type ArtOrigin = 'licensed' | 'ai-generated' | 'own';

export type ArtStatus = 'draft' | 'approved' | 'rejected';

export interface ArtAsset {
  id: string;
  role: ArtRole;
  /** A quién pertenece. `fictional` solo es verdadero para obras y personas de la demo. */
  subject: { kind: 'work' | 'profile'; id: string; fictional: boolean };
  source: ImageSourcePropType;
  width: number;
  height: number;
  /** Clave de `strings.art` con el texto alternativo. */
  altKey: string;
  provenance: {
    origin: ArtOrigin;
    author: string;
    /** Herramienta y versión, o titular de los derechos. */
    tool: string;
    /** Fecha en que se revisaron las condiciones de uso o la licencia. */
    rightsCheckedOn: string;
    similarityReviewed: boolean;
  };
  status: ArtStatus;
}

/**
 * Recursos aprobados. Está vacío a propósito: todavía no hay ninguna imagen.
 * Para añadir una, copia el archivo a `assets/visual/`, crea su entrada con un
 * `require` estático y añade el texto alternativo. Ninguna pantalla cambia.
 */
export const ART_MANIFEST: readonly ArtAsset[] = [];
