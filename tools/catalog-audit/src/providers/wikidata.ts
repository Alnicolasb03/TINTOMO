import type { HttpClient } from '../lib/http.ts';
import { digitsOnly, hyphenationCandidates, toIsbn13 } from '../lib/isbn.ts';
import type { Connector, SampleReference, SourceRecord } from '../types.ts';

const API = 'https://www.wikidata.org/w/api.php';
const SPARQL = 'https://query.wikidata.org/sparql';
const ISBN_BATCH = 15;
const CANDIDATES = 5;

interface SparqlRow {
  item: { value: string };
  itemLabel?: { value: string };
  isbn: { value: string };
  publisherLabel?: { value: string };
  date?: { value: string };
  authorLabel?: { value: string };
}

interface Claim {
  mainsnak?: { datavalue?: { value?: { id?: string; time?: string } | string } };
}

interface Entity {
  id: string;
  labels?: Record<string, { value: string }>;
  claims?: Record<string, Claim[]>;
}

export function isbnQuery(hyphenated: readonly string[]): string {
  const values = hyphenated.map((isbn) => `"${isbn}"`).join(' ');
  return `SELECT ?item ?itemLabel ?isbn ?publisherLabel ?date ?authorLabel WHERE {
  VALUES ?isbn { ${values} }
  ?item wdt:P212 ?isbn .
  OPTIONAL { ?item wdt:P123 ?publisher }
  OPTIONAL { ?item wdt:P577 ?date }
  OPTIONAL { ?item wdt:P50 ?author }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en,fr,ja". }
}`;
}

/** Agrupa filas de SPARQL por ISBN sin guiones; un elemento puede repetirse por autor. */
export function parseIsbnRows(rows: readonly SparqlRow[]): Map<string, SourceRecord[]> {
  const records = new Map<string, SourceRecord>();
  for (const row of rows) {
    const isbn = digitsOnly(row.isbn.value);
    const id = row.item.value.split('/').pop() ?? row.item.value;
    const key = `${isbn}:${id}`;
    const record = records.get(key) ?? {
      provider: 'wikidata',
      externalId: id,
      url: row.item.value,
      kind: 'edition' as const,
      title: row.itemLabel?.value ?? '',
      creators: [],
      publisher: row.publisherLabel?.value ?? null,
      year: row.date ? Number(row.date.value.slice(0, 4)) : null,
      isbns: [isbn],
      language: null,
    };
    const author = row.authorLabel?.value;
    if (author && !record.creators.includes(author)) record.creators.push(author);
    records.set(key, record);
  }
  const grouped = new Map<string, SourceRecord[]>();
  for (const record of records.values()) {
    const isbn = record.isbns[0] ?? '';
    grouped.set(isbn, [...(grouped.get(isbn) ?? []), record]);
  }
  return grouped;
}

/**
 * Un título corto es ambiguo ("Monster" devuelve un pueblo), así que se añade el apellido.
 * Se prueba primero el título original: el español suele ser el de una edición concreta.
 */
export function searchQueries(reference: SampleReference): string[] {
  const surname = reference.creators[0]?.trim().split(/\s+/).pop() ?? '';
  const titles = [reference.workTitle, reference.workTitleEs].flatMap((title) =>
    title ? [title.replace(/\s+\d+$/, '').trim()] : [],
  );
  return [...new Set(titles.map((title) => `${title} ${surname}`.trim()))];
}

function claimIds(entity: Entity, property: string): string[] {
  return (entity.claims?.[property] ?? []).flatMap((claim) => {
    const value = claim.mainsnak?.datavalue?.value;
    return typeof value === 'object' && value?.id ? [value.id] : [];
  });
}

function label(entity: Entity | undefined): string {
  const labels = entity?.labels ?? {};
  return labels['es']?.value ?? labels['en']?.value ?? Object.values(labels)[0]?.value ?? '';
}

export class WikidataConnector implements Connector {
  readonly name = 'wikidata';
  private readonly names = new Map<string, string>();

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
      const hyphenated = isbns.slice(start, start + ISBN_BATCH).flatMap(hyphenationCandidates);
      if (hyphenated.length === 0) continue;
      const url = `${SPARQL}?${new URLSearchParams({ query: isbnQuery(hyphenated), format: 'json' })}`;
      const data = await this.http.getJson<{ results: { bindings: SparqlRow[] } }>(url, {
        Accept: 'application/sparql-results+json',
      });
      for (const [isbn, records] of parseIsbnRows(data?.results.bindings ?? [])) {
        found.set(isbn, records);
      }
    }
    return found;
  }

  private async entities(ids: readonly string[], props: string): Promise<Record<string, Entity>> {
    if (ids.length === 0) return {};
    const params = new URLSearchParams({
      action: 'wbgetentities',
      ids: ids.join('|'),
      props,
      languages: 'es|en',
      languagefallback: '1',
      format: 'json',
      maxlag: '5',
    });
    const data = await this.http.getJson<{ entities?: Record<string, Entity> }>(`${API}?${params}`);
    return data?.entities ?? {};
  }

  private async search(query: string): Promise<string[]> {
    const params = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: query,
      srnamespace: '0',
      srlimit: String(CANDIDATES),
      srprop: '',
      format: 'json',
      maxlag: '5',
    });
    const data = await this.http.getJson<{ query?: { search?: { title: string }[] } }>(`${API}?${params}`);
    return (data?.query?.search ?? []).map((hit) => hit.title);
  }

  /** Los nombres se guardan entre referencias: reduce peticiones a una API con límite estricto. */
  private async resolveNames(ids: readonly string[]): Promise<void> {
    const missing = [...new Set(ids)].filter((id) => !this.names.has(id)).slice(0, 50);
    const entities = await this.entities(missing, 'labels');
    for (const id of missing) this.names.set(id, label(entities[id]));
  }

  async fetchByTitle(reference: SampleReference): Promise<SourceRecord[]> {
    let ids: string[] = [];
    for (const query of searchQueries(reference)) {
      ids = await this.search(query);
      if (ids.length > 0) break;
    }

    const items = await this.entities(ids, 'labels|claims');
    await this.resolveNames(
      Object.values(items).flatMap((item) => [
        ...claimIds(item, 'P50'),
        ...claimIds(item, 'P170'),
        ...claimIds(item, 'P123'),
      ]),
    );

    return ids.flatMap((id) => {
      const item = items[id];
      if (!item) return [];
      const creators = [...claimIds(item, 'P50'), ...claimIds(item, 'P170')];
      const publisher = claimIds(item, 'P123')[0];
      return [
        {
          provider: 'wikidata',
          externalId: id,
          url: `https://www.wikidata.org/wiki/${id}`,
          kind: 'work' as const,
          title: label(item),
          creators: creators.map((creator) => this.names.get(creator) ?? '').filter(Boolean),
          publisher: publisher ? this.names.get(publisher) || null : null,
          year: null,
          isbns: [],
          language: null,
        },
      ];
    });
  }
}
