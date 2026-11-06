import type { HttpClient } from '../lib/http.ts';
import { toIsbn13 } from '../lib/isbn.ts';
import type { Connector, SampleReference, SourceRecord } from '../types.ts';

interface Volume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    language?: string;
    industryIdentifiers?: { identifier: string }[];
  };
}

export function parseVolume(volume: Volume): SourceRecord {
  const info = volume.volumeInfo ?? {};
  return {
    provider: 'googlebooks',
    externalId: volume.id,
    url: `https://www.googleapis.com/books/v1/volumes/${volume.id}`,
    kind: 'edition',
    title: info.title ?? '',
    creators: info.authors ?? [],
    publisher: info.publisher ?? null,
    year: info.publishedDate ? Number(info.publishedDate.slice(0, 4)) : null,
    isbns: info.industryIdentifiers?.map((item) => item.identifier) ?? [],
    language: info.language ?? null,
  };
}

/**
 * No ejecutado en vivo: la documentación exige clave. Sus condiciones limitan el cobro a
 * usuarios y la creación de bases propias (docs/CAT_01_FUENTES.md), así que aquí solo
 * mediría cobertura.
 */
export class GoogleBooksConnector implements Connector {
  readonly name = 'googlebooks';

  constructor(
    private readonly http: HttpClient,
    private readonly env: NodeJS.ProcessEnv = process.env,
  ) {}

  unavailableReason(): string | null {
    return this.env.GOOGLE_BOOKS_API_KEY ? null : 'Requiere clave de API (GOOGLE_BOOKS_API_KEY)';
  }

  private async search(query: string): Promise<SourceRecord[]> {
    const params = new URLSearchParams({
      q: query,
      maxResults: '5',
      key: this.env.GOOGLE_BOOKS_API_KEY ?? '',
    });
    const url = `https://www.googleapis.com/books/v1/volumes?${params}`;
    const data = await this.http.getJson<{ items?: Volume[] }>(url);
    return (data?.items ?? []).map(parseVolume);
  }

  async fetchByIsbn(references: readonly SampleReference[]): Promise<Map<string, SourceRecord[]>> {
    const found = new Map<string, SourceRecord[]>();
    for (const reference of references) {
      const isbn = reference.edition.isbn ? toIsbn13(reference.edition.isbn) : null;
      if (!isbn) continue;
      const records = await this.search(`isbn:${isbn}`);
      if (records.length > 0) found.set(isbn, records);
    }
    return found;
  }

  fetchByTitle(reference: SampleReference): Promise<SourceRecord[]> {
    const title = reference.workTitleEs ?? reference.workTitle ?? '';
    return title ? this.search(`intitle:${title}`) : Promise.resolve([]);
  }
}
