import type { ImageSourcePropType } from 'react-native';

import { DEMO_COVERS } from '@/visual/demo-covers';

export type ArtRole = 'cover' | 'banner' | 'avatar';

/** `licensed`: derechos documentados. `ai-generated` y `own`: arte original. */
export type ArtOrigin = 'licensed' | 'ai-generated' | 'own';

/**
 * `prototype`: boceto para la demo, nunca publicable. `approved`: revisado para publicar.
 */
export type ArtStatus = 'draft' | 'prototype' | 'approved' | 'rejected';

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
    /** null mientras no se haya documentado. */
    author: string | null;
    /** Herramienta y versión, o titular de los derechos. null si no consta. */
    tool: string | null;
    /** Fecha en que se revisaron las condiciones de uso o la licencia. */
    rightsCheckedOn: string | null;
    similarityReviewed: boolean;
    notes?: string;
  };
  status: ArtStatus;
}

/**
 * Recursos de imagen. Hoy solo hay bocetos de prototipo para obras ficticias.
 * Para añadir uno, copia el archivo optimizado, crea su entrada con un `require`
 * estático y añade el texto alternativo. Ninguna pantalla cambia.
 */
export const ART_MANIFEST: readonly ArtAsset[] = [...DEMO_COVERS];
