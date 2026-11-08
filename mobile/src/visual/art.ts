import { ART_MANIFEST, type ArtAsset, type ArtRole } from '@/visual/manifest';

/**
 * `demo`: el prototipo actual, que admite bocetos de obras ficticias.
 * `release`: lo que podría publicarse; solo recursos aprobados con procedencia completa.
 */
export type ArtStage = 'demo' | 'release';

/** Esta app es una demo local. Cambiar a `release` retira todos los bocetos de golpe. */
export const APP_ART_STAGE: ArtStage = 'demo';

/** A igual sujeto, gana lo que tiene derechos documentados. */
const ORIGIN_PRIORITY: readonly ArtAsset['provenance']['origin'][] = ['licensed', 'own', 'ai-generated'];

/** Devuelve los problemas de un recurso en una etapa; lista vacía si se puede usar. */
export function validateAsset(asset: ArtAsset, stage: ArtStage = 'release'): string[] {
  const problems: string[] = [];
  const { provenance, subject } = asset;
  if (!asset.altKey) problems.push('sin texto alternativo');
  if (asset.width <= 0 || asset.height <= 0) problems.push('sin dimensiones');
  // Una imagen inventada nunca puede presentarse como portada de una obra real.
  if (asset.role === 'cover' && provenance.origin !== 'licensed' && !subject.fictional) {
    problems.push('arte original asignado a una obra real');
  }

  if (stage === 'demo' && asset.status === 'prototype') {
    // Un boceto solo vale para algo inventado, sea cual sea su origen.
    if (!subject.fictional) problems.push('boceto asignado a algo real');
    return problems;
  }

  if (asset.status !== 'approved') problems.push('no está aprobado');
  if (!provenance.author || !provenance.tool) problems.push('procedencia incompleta');
  if (!provenance.rightsCheckedOn) problems.push('derechos sin revisar');
  if (provenance.origin !== 'licensed' && !provenance.similarityReviewed) {
    problems.push('similitud sin revisar');
  }
  return problems;
}

export function artFor(
  role: ArtRole,
  subjectId: string,
  manifest: readonly ArtAsset[] = ART_MANIFEST,
  stage: ArtStage = APP_ART_STAGE,
): ArtAsset | null {
  const candidates = manifest.filter(
    (asset) => asset.role === role && asset.subject.id === subjectId && validateAsset(asset, stage).length === 0,
  );
  const rank = (asset: ArtAsset) => ORIGIN_PRIORITY.indexOf(asset.provenance.origin);
  return [...candidates].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}
