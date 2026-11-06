import type { HttpClient } from '../lib/http.ts';
import { SEGMENTS, type Connector, type SampleReference, type SourceRecord } from '../types.ts';

const BASE = 'https://www.comics.org/api';
/** El acceso anónimo es solo para pruebas (30/h): se audita un subconjunto fijo. */
export const GCD_REFERENCES_PER_SEGMENT = 5;
/** Tope de la ejecución: series y editoriales, por debajo del cupo anónimo de 30 por hora. */
export const GCD_MAX_REQUESTS = 28;
const MAX_SERIES_PER_REFERENCE = 2;

interface GcdSeries {
  api_url: string;
  name: string;
  country?: string;
  language?: string;
  year_began?: number;
  publisher?: string;
}

export function parseSeries(series: GcdSeries): SourceRecord {
  return {
    provider: 'gcd',
    externalId: series.api_url,
    url: series.api_url,
    kind: 'series',
    title: series.name,
    creators: [],
    publisher: series.publisher ?? null,
    year: series.year_began ?? null,
    isbns: [],
    language: series.language ?? null,
  };
}

/** Solo interesan series en español: el filtro de idioma no existe en la URL de la API. */
export function isSpanishSeries(series: GcdSeries): boolean {
  const language = series.language?.toLowerCase() ?? '';
  const country = series.country?.toLowerCase() ?? '';
  return language.endsWith('/es/') || language === 'es' || language.includes('spanish') || country.includes('/es/') || country === 'es' || country.includes('spain');
}

export class GcdConnector implements Connector {
  readonly name = 'gcd';
  private readonly publishers = new Map<string, string | null>();

  constructor(private readonly http: HttpClient) {}

  unavailableReason(): null {
    return null;
  }

  selectReferences(references: readonly SampleReference[]): SampleReference[] {
    return SEGMENTS.flatMap((segment) => {
      const inSegment = references.filter((reference) => reference.segment === segment);
      const step = Math.max(1, Math.floor(inSegment.length / GCD_REFERENCES_PER_SEGMENT));
      return inSegment.filter((_, index) => index % step === 0).slice(0, GCD_REFERENCES_PER_SEGMENT);
    });
  }

  /** La API devuelve la editorial como URL. Se resuelve el nombre, con caché por el cupo horario. */
  private async publisherName(url: string | undefined): Promise<string | null> {
    if (!url) return null;
    const cached = this.publishers.get(url);
    if (cached !== undefined) return cached;
    const data = await this.http.getJson<{ name?: string }>(url);
    const name = data?.name ?? null;
    this.publishers.set(url, name);
    return name;
  }

  async fetchByTitle(reference: SampleReference): Promise<SourceRecord[]> {
    const title = reference.workTitleEs ?? reference.workTitle;
    if (!title) return [];
    const url = `${BASE}/series/name/${encodeURIComponent(title)}/?format=json`;
    const data = await this.http.getJson<{ results?: GcdSeries[] }>(url);
    const spanish = (data?.results ?? []).filter(isSpanishSeries).slice(0, MAX_SERIES_PER_REFERENCE);

    const records: SourceRecord[] = [];
    for (const series of spanish) {
      const publisher = await this.publisherName(series.publisher);
      records.push({ ...parseSeries(series), publisher });
    }
    return records;
  }
}
