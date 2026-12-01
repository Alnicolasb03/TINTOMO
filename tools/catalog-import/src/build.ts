import { mapFormat, mapPublicationKind, numberSortFrom } from './reference.ts';
import type { Dataset, Evidence, SourceId, SpanishEdition, WorkRecord } from './types.ts';

/** Una referencia de la muestra verificada de CAT-01. */
export interface SampleReference {
  readonly id: string;
  readonly workTitleEs: string | null;
  readonly publicationKind: string | null;
  readonly volumeLabel: string | null;
  readonly verification: string;
  readonly edition: {
    readonly title: string;
    readonly publisher: string;
    readonly year: number | null;
    readonly isbn: string | null;
    readonly format: string | null;
    readonly isReissue: boolean | null;
  } | null;
  readonly evidence: readonly { url: string; checkedOn: string; observed: readonly string[] }[];
}

/** Una decisión editorial del catálogo inicial. */
export interface Selection {
  readonly key: string;
  /**
   * Referencia de la muestra de CAT-01. Se puede omitir cuando la obra se
   * verificó fuera de esa muestra; entonces `edicionEspanola` es obligatoria y
   * aporta su propia procedencia.
   */
  readonly sampleId?: string;
  readonly canonicalTitle: string;
  readonly originalLanguage: string;
  readonly countryOfOrigin: string;
  readonly status: WorkRecord['status'];
  readonly tradition: WorkRecord['tradition'];
  readonly demography: WorkRecord['demography'];
  readonly genres: readonly string[];
  readonly titles: WorkRecord['titles'];
  readonly credits: WorkRecord['credits'];
  readonly wikidataQuery: string;
  /**
   * Rechazo manual tras revisar lo que devolvió Wikidata. Se usa cuando el
   * elemento aceptado no es la obra impresa (por ejemplo, su adaptación a
   * televisión). La obra se importa sin año ni identificador.
   */
  readonly wikidataRechazado?: string;
  /**
   * Edición española verificada fuera de la muestra de CAT-01. Se usa cuando la
   * muestra no tiene la edición que queremos (por ejemplo, tiene el tomo 9 y
   * necesitamos el 1). Exige sus propias páginas de procedencia.
   */
  readonly edicionEspanola?: Omit<SpanishEdition, 'sampleId'> & { readonly sampleId?: string };
  /**
   * Año de la primera publicación comprobado a mano, cuando Wikidata no lo
   * tiene. Exige que `evidence` de la obra incluya la página donde se vio.
   */
  readonly anoPrimeraPublicacion?: number;
  /**
   * Título comercial de la serie española, cuando la ficha de CAT-01 trae el
   * rótulo interno de la fuente («BERSERK (2017, PANINI MANGA) -MAXIMUM- 1»).
   */
  readonly serieEspanola?: string;
  /** Título comercial del tomo, por el mismo motivo. */
  readonly tituloPublicacion?: string;
}

/** Lo que la verificación contra Wikidata ha confirmado para una obra. */
export interface WikidataConfirmation {
  readonly key: string;
  readonly qid: string | null;
  readonly firstPublishedYear: number | null;
  readonly publisherLabel: string | null;
}

function toEvidence(raw: SampleReference['evidence']): Evidence[] {
  return raw.map((item) => ({ url: item.url, checkedOn: item.checkedOn, observed: [...item.observed] }));
}

function buildSpanishEdition(sample: SampleReference): SpanishEdition | null {
  // Solo se importa la edición si está verificada y tiene procedencia.
  if (sample.verification !== 'verificada') return null;
  if (!sample.edition || sample.evidence.length === 0) return null;
  const kind = mapPublicationKind(sample.publicationKind);
  if (!kind) return null;
  const isbn = sample.edition.isbn ? sample.edition.isbn.replace(/[^0-9]/g, '') : null;
  return {
    sampleId: sample.id,
    publisher: sample.edition.publisher,
    publicationKind: kind as SpanishEdition['publicationKind'],
    numberLabel: sample.volumeLabel,
    numberSort: numberSortFrom(sample.volumeLabel),
    title: sample.edition.title,
    year: sample.edition.year,
    isbn13: isbn && isbn.length === 13 ? isbn : null,
    // Un ISBN-10 se guarda como ISBN-10. Convertirlo a 13 sería inventar un
    // identificador que nadie ha publicado.
    isbn10: isbn && isbn.length === 10 ? isbn : null,
    format: mapFormat(sample.edition.format) as SpanishEdition['format'],
    editionLabel: sample.edition.isReissue === true ? 'Reedición' : null,
    isReissue: sample.edition.isReissue,
    evidence: toEvidence(sample.evidence),
  };
}

/**
 * Une las decisiones editoriales con la muestra verificada de CAT-01 y con lo
 * confirmado en Wikidata. Nada que no venga de una de las tres entra aquí.
 */
export function buildDataset(
  selections: readonly Selection[],
  samples: readonly SampleReference[],
  confirmations: readonly WikidataConfirmation[],
  generatedOn: string,
  version = '0.1.0',
): Dataset {
  const byId = new Map(samples.map((sample) => [sample.id, sample]));
  const byKey = new Map(confirmations.map((item) => [item.key, item]));

  const works: WorkRecord[] = selections.map((selection) => {
    const sample = selection.sampleId === undefined ? undefined : byId.get(selection.sampleId);
    if (selection.sampleId !== undefined && !sample) {
      throw new Error(`La muestra de CAT-01 no tiene ${selection.sampleId} (${selection.key})`);
    }
    // Sin muestra, la edición verificada a mano es la única procedencia posible.
    if (!sample && !selection.edicionEspanola) {
      throw new Error(`«${selection.key}» no tiene muestra de CAT-01 ni edición española verificada`);
    }
    const confirmed = selection.wikidataRechazado ? undefined : byKey.get(selection.key);

    const provenance: Record<string, SourceId> = {
      canonicalTitle: 'tintomo-editorial',
      titles: 'tintomo-editorial',
      credits: 'tintomo-editorial',
      tradition: 'tintomo-editorial',
      genres: 'tintomo-editorial',
    };
    if (selection.demography !== null) provenance['demography'] = 'tintomo-editorial';

    // Wikidata primero; si no lo tiene, el año comprobado a mano.
    const year = confirmed?.firstPublishedYear ?? selection.anoPrimeraPublicacion ?? null;
    if (year !== null) {
      provenance['firstPublishedYear'] = confirmed?.firstPublishedYear ? 'wikidata' : 'tintomo-editorial';
    }
    const qid = confirmed?.qid ?? null;
    if (qid !== null) provenance['wikidata'] = 'wikidata';

    const baseEdition = selection.edicionEspanola
      ? { ...selection.edicionEspanola, sampleId: selection.edicionEspanola.sampleId ?? `manual:${selection.key}` }
      : sample
        ? buildSpanishEdition(sample)
        : null;
    const spanishEdition: SpanishEdition | null = baseEdition
      ? {
          ...baseEdition,
          ...(selection.serieEspanola ? { seriesTitle: selection.serieEspanola } : {}),
          ...(selection.tituloPublicacion ? { title: selection.tituloPublicacion } : {}),
        }
      : null;
    if (spanishEdition) provenance['spanishEdition'] = 'tintomo-editorial';

    return {
      key: selection.key,
      canonicalTitle: selection.canonicalTitle,
      originalLanguage: selection.originalLanguage,
      countryOfOrigin: selection.countryOfOrigin,
      firstPublishedYear: year,
      status: selection.status,
      titles: selection.titles,
      credits: selection.credits,
      originalPublisher: confirmed?.publisherLabel ?? null,
      tradition: selection.tradition,
      demography: selection.demography,
      genres: selection.genres,
      wikidata: qid,
      provenance,
      // La procedencia de la obra es la de su edición verificada a mano cuando
      // la hay; si no, la de la referencia de CAT-01.
      evidence: selection.edicionEspanola
        ? [...selection.edicionEspanola.evidence]
        : toEvidence(sample?.evidence ?? []),
      spanishEdition,
      ...(selection.wikidataRechazado
        ? { notes: `Wikidata rechazado a mano: ${selection.wikidataRechazado}` }
        : sample && sample.verification !== 'verificada'
          ? { notes: `La referencia ${sample.id} de CAT-01 es parcial: se importa la obra, no la edición.` }
          : {}),
    } satisfies WorkRecord;
  });

  return { version, generatedOn, works };
}
