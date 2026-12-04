/**
 * SQL de las portadas enlazadas.
 *
 * Una fila de `cover_assets` por edición, con `source_url` y origen
 * `external_link`: la imagen la sirve Open Library y nosotros no guardamos
 * copia de nada. La base de uso va escrita en la propia fila, que es lo que
 * exige `approved_needs_rights` para poder aprobarla.
 *
 * El identificador es determinista, como el del resto del importador, así que
 * volver a pasar el archivo no duplica ninguna portada.
 */

import { coverQuality, type CoverProbe } from './covers.ts';
import { entityId, TINTOMO_NAMESPACE, uuidV5 } from './ids.ts';
import { quote } from './sql.ts';
import type { Dataset } from './types.ts';

/** Base de uso que se guarda en cada fila. La investigación está en docs/COVER_RIGHTS.md. */
export const USAGE_BASIS =
  'Enlace a covers.openlibrary.org, sin descarga ni copia. Open Library invita expresamente a ' +
  'mostrar portadas enlazadas en páginas públicas (openlibrary.org/dev/docs/api/covers). ' +
  'Uso sin ánimo de lucro. Investigación y límites en docs/COVER_RIGHTS.md.';

export interface CoverRow {
  readonly id: string;
  readonly workKey: string;
  readonly editionId: string;
  readonly sourceUrl: string;
  readonly width: number;
  readonly height: number;
  readonly altText: string;
  readonly rightsHolder: string;
}

export interface CoverPlan {
  readonly sql: string;
  readonly rows: readonly CoverRow[];
  readonly descartadas: readonly { readonly workKey: string; readonly motivo: string }[];
}

function coverId(workKey: string): string {
  return uuidV5(TINTOMO_NAMESPACE, `cover:openlibrary:${workKey}`);
}

export function buildCoverSql(
  dataset: Dataset,
  probes: readonly CoverProbe[],
  documentedOn: string,
): CoverPlan {
  const byKey = new Map(dataset.works.map((work) => [work.key, work]));
  const rows: CoverRow[] = [];
  const descartadas: { workKey: string; motivo: string }[] = [];

  for (const probe of probes) {
    const work = byKey.get(probe.key);
    if (!work?.spanishEdition?.isbn13) {
      descartadas.push({ workKey: probe.key, motivo: 'sin edición española con ISBN' });
      continue;
    }
    const motivo = coverQuality(probe);
    if (motivo !== null) {
      descartadas.push({ workKey: probe.key, motivo });
      continue;
    }
    const edition = work.spanishEdition;
    rows.push({
      id: coverId(probe.key),
      workKey: probe.key,
      editionId: entityId('edition', `${work.key}:es:${edition.isbn13}`),
      // Se guarda la URL sin `default=false`: en la app, una imagen que falla
      // cae a la cubierta tipográfica, y un 404 lo hace antes que un hueco.
      sourceUrl: probe.url.replace('?default=false', ''),
      width: probe.width as number,
      height: probe.height as number,
      altText: `Portada de ${edition.title}`,
      rightsHolder: edition.publisher,
    });
  }

  const inserts = rows
    .map(
      (row) =>
        `  (${quote(row.id)}, ${quote(row.editionId)}, ${quote(row.sourceUrl)}, ${row.width}, ${row.height}, ` +
        `${quote(row.altText)}, 'external_link', ${quote(row.rightsHolder)}, ${quote(USAGE_BASIS)}, ` +
        `${quote(documentedOn)}::date, 'approved')`,
    )
    .join(',\n');

  const sql =
    '-- Portadas enlazadas desde Open Library. Generado por catalog-import.\n' +
    `-- Fecha: ${documentedOn}. Obras con portada: ${rows.length}. Descartadas: ${descartadas.length}.\n` +
    '-- Ninguna imagen se descarga ni se aloja: solo se guarda la URL que se muestra.\n' +
    '-- Deshacer: results/deshacer-portadas.sql\n\n' +
    'begin;\n\n' +
    'insert into public.cover_assets\n' +
    '  (id, edition_id, source_url, width, height, alt_text, origin, rights_holder, usage_basis, usage_documented_on, status)\n' +
    'values\n' +
    `${inserts}\n` +
    'on conflict (id) do nothing;\n\n' +
    'commit;\n';

  return { sql, rows, descartadas };
}

export function buildCoverUndoSql(plan: CoverPlan): string {
  const ids = plan.rows.map((row) => quote(row.id)).join(', ');
  return (
    '-- Retira las portadas enlazadas que creó importar-portadas.sql.\n' +
    '-- No toca ninguna otra fila de cover_assets.\n\n' +
    'begin;\n\n' +
    `delete from public.cover_assets where id in (${ids});\n\n` +
    'commit;\n'
  );
}
