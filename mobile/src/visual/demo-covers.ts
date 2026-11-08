import type { ArtAsset } from '@/visual/manifest';

/**
 * Seis bocetos de cubierta para obras ficticias de la demo (`mobile/assets/demo-covers/`).
 * Procedencia según `mobile/assets/README.md`: recortes de una lámina generada, estado
 * LOW_RES_CONCEPT_NOT_FINAL. Las copias de `app/` quitan la franja de géneros y el marco de
 * la lámina, recortan a 2:3 (360 × 540) y pesan unos 36 KB. No son artes finales ni portadas reales.
 *
 * Para comprobar respaldos sin tocar código:
 * - EXPO_PUBLIC_DEMO_ART=off: sin imágenes, solo cubiertas tipográficas.
 * - EXPO_PUBLIC_DEMO_ART=broken: imágenes que no cargan, para ver el respaldo tras el error.
 */
const MODE = process.env.EXPO_PUBLIC_DEMO_ART;

const PROVENANCE: ArtAsset['provenance'] = {
  origin: 'ai-generated',
  author: null,
  tool: null,
  rightsCheckedOn: null,
  similarityReviewed: false,
  notes: 'Lámina generada facilitada por producto; herramienta y condiciones de uso sin documentar.',
};

const BROKEN = { uri: 'file:///tintomo/no-existe/cubierta.jpg' };

function cover(workId: string, file: number): ArtAsset {
  return {
    id: `demo-cover-${workId}`,
    role: 'cover',
    subject: { kind: 'work', id: workId, fictional: true },
    source: MODE === 'broken' ? BROKEN : file,
    width: 360,
    height: 540,
    altKey: `cover.${workId}`,
    provenance: PROVENANCE,
    status: 'prototype',
  };
}

const ALL: readonly ArtAsset[] = [
  cover('d1', require('../../assets/demo-covers/app/la_cartografa_de_tinta.jpg')),
  cover('d2', require('../../assets/demo-covers/app/mareas_de_oxido.jpg')),
  cover('d3', require('../../assets/demo-covers/app/el_ultimo_tranvia_de_kofu.jpg')),
  cover('d4', require('../../assets/demo-covers/app/capitana_vertigo.jpg')),
  cover('d5', require('../../assets/demo-covers/app/faro_de_papel.jpg')),
  cover('d8', require('../../assets/demo-covers/app/noche_de_gruas.jpg')),
];

export const DEMO_COVERS: readonly ArtAsset[] = MODE === 'off' ? [] : ALL;
