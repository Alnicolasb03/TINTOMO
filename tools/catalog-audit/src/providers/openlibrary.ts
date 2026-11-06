import type { HttpClient } from '../lib/http.ts';
import { toIsbn13 } from '../lib/isbn.ts';
import type { Connector, SampleReference, SourceRecord } from '../types.ts';

const BASE = 'https://openlibrary.org';
const ISBN_BATCH = 20;

interface BooksEntry {
  url?: string;
  key?: string;
  title?: string;
  authors?: { name: string }[];
  publishers?: { name: string }[];
  publish_date?: string;
  identifiers?: { isbn_13?: string[]; isbn_10?: string[] };
}

interface SearchDoc {
  key: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  isbn?: string[];
  publisher?: string[];
}

function yearOf(value: string | undefined): number | null {
  const match = value?.match(/\b(1[89]\d{2}|20\d{2})\b/);
  return match?.[1] ? Number(match[1]) : null;
}

export function parseBooksEntry(entry: BooksEntry): SourceRecord {
  const key = entry.key ?? entry.url ?? '';
  return {
    provider: 'openlibrary',
    externalId: key,
    url: entry.url ?? `${BASE}${key}`,
    kind: 'edition',
    title: entry.title ?? '',
    creators: entry.authors?.map((author) => author.name) ?? [],
    publisher: entry.publishers?.[0]?.name ?? null,
    year: yearOf(entry.publish_date),
    isbns: [...(entry.identifiers?.isbn_13 ?? []), ...(entry.identifiers?.isbn_10 ?? [])],
    language: null,
  };
}

export function parseSearchDoc(doc: SearchDoc): SourceRecord {
  return {
    provider: 'openlibrary',
    externalId: doc.key,
    url: `${BASE}${doc.key}`,
    kind: 'work',
    title: doc.title ?? '',
    creators: doc.author_name ?? [],
    publisher: null,
    year: doc.first_publish_year ?? null,
    isbns: doc.isbn ?? [],
    language: null,
  };
}

export class OpenLibraryConnector implements Connector {
  readonly name = 'openlibrary';

  constructor(private readonly http: HttpClient) {}

  unavailableReason(): null {
    return null;
  }

  async fetchByIsbn(references: readonly SampleReference[]): Promise<Map<string, SourceRecord[]>> {
    const isbns = references.flatMap((reference) => {
      const isbn = reference.edition.isbn ? toIsbn13(reference.edition.isbn) : null;
      return isbn ? [isbn] : [];
    });
    const found = new Map<string, SourceRecord[]>();

    for (let start = 0; start < isbns.length; start += ISBN_BATCH) {
      const chunk = isbns.slice(start, start + ISBN_BATCH);
      const bibkeys = chunk.map((isbn) => `ISBN:${isbn}`).join(',');
      const url = `${BASE}/api/books?bibkeys=${encodeURIComponent(bibkeys)}&format=json&jscmd=data`;
      const data = await this.http.getJson<Record<string, BooksEntry>>(url);
      for (const [bibkey, entry] of Object.entries(data ?? {})) {
        found.set(bibkey.replace('ISBN:', ''), [parseBooksEntry(entry)]);
      }
    }
    return found;
  }

  async fetchByTitle(reference: SampleReference): Promise<SourceRecord[]> {
    const title = reference.workTitleEs ?? reference.workTitle ?? reference.edition.title;
    if (!title) return [];
    const params = new URLSearchParams({
      title,
      lang: 'es',
      fields: 'key,title,author_name,first_publish_year,isbn',
      limit: '5',
    });
    const data = await this.http.getJson<{ docs?: SearchDoc[] }>(`${BASE}/search.json?${params}`);
    return (data?.docs ?? []).map(parseSearchDoc);
  }
}
