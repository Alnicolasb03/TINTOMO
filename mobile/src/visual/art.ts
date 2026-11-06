import { ART_MANIFEST, type ArtAsset, type ArtRole } from '@/visual/manifest';

/** A igual sujeto, gana lo que tiene derechos documentados. */
const ORIGIN_PRIORITY: readonly ArtAsset['provenance']['origin'][] = ['licensed', 'own', 'ai-generated'];

/** Devuelve los problemas de un recurso; lista vacía si se puede publicar. */
export function validateAsset(asset: ArtAsset): string[] {
  const problems: string[] = [];
  const { provenance, subject } = asset;
  if (asset.status !== 'approved') problems.push('no está aprobado');
  if (!asset.altKey) problems.push('sin texto alternativo');
  if (asset.width <= 0 || asset.height <= 0) problems.push('sin dimensiones');
  if (!provenance.author || !provenance.tool) problems.push('procedencia incompleta');
  if (!provenance.rightsCheckedOn) problems.push('derechos sin revisar');
  if (provenance.origin !== 'licensed' && !provenance.similarityReviewed) {
    problems.push('similitud sin revisar');
  }
  // Una imagen inventada nunca puede presentarse como portada de una obra real.
  if (asset.role === 'cover' && provenance.origin !== 'licensed' && !subject.fictional) {
    problems.push('arte original asignado a una obra real');
  }
  return problems;
}

export function artFor(
  role: ArtRole,
  subjectId: string,
  manifest: readonly ArtAsset[] = ART_MANIFEST,
): ArtAsset | null {
  const candidates = manifest.filter(
    (asset) => asset.role === role && asset.subject.id === subjectId && validateAsset(asset).length === 0,
  );
  const rank = (asset: ArtAsset) => ORIGIN_PRIORITY.indexOf(asset.provenance.origin);
  return [...candidates].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}
