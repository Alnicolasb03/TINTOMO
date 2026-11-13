/**
 * Verificación contra Wikidata (CC0). Solo lectura.
 * Las peticiones van en serie, agrupadas (hasta 50 elementos por llamada) y con
 * espera entre ellas, como pide la etiqueta de la API de Wikimedia. Ante un 429
 * respeta `Retry-After` y reintenta.
 */

const API = 'https://www.wikidata.org/w/api.php';
const USER_AGENT =
  'tintomo-catalog-import/0.1 (aplicacion de catalogo de comic; contacto pendiente de definir)';
const MIN_INTERVAL_MS = 2500;
const MAX_RETRIES = 4;
const MAX_IDS_PER_CALL = 50;

export interface WikidataHit {
  readonly qid: string;
  readonly label: string | null;
  readonly description: string | null;
  /** P577, año de la primera publicación. */
  readonly firstPublishedYear: number | null;
  readonly publisherQid: string | null;
  readonly publisherLabel: string | null;
  readonly authorQids: readonly string[];
  readonly authorLabels: readonly string[];
  readonly instanceOf: readonly string[];
  readonly url: string;
}

export interface LookupResult {
  readonly key: string;
  readonly query: string;
  readonly hit: WikidataHit | null;
  /** Por qué se aceptó o se rechazó. Queda en el informe. */
  readonly decision: string;
}

type Json = Record<string, unknown>;

export interface Fetcher {
  (url: string): Promise<Json>;
}

let lastRequest = 0;
let requests = 0;

export function requestCount(): number {
  return requests;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function politeFetch(url: string): Promise<Json> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const wait = MIN_INTERVAL_MS - (Date.now() - lastRequest);
    if (wait > 0) await sleep(wait);
    lastRequest = Date.now();
    requests += 1;
    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
    if (response.ok) return (await response.json()) as Json;
    if (response.status === 429 || response.status >= 500) {
      const retryAfter = Number(response.headers.get('retry-after'));
      const backoff = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000 * (attempt + 1);
      await sleep(Math.min(backoff, 60_000));
      continue;
    }
    throw new Error(`Wikidata respondió ${response.status}`);
  }
  throw new Error('Wikidata sigue limitando las peticiones tras varios reintentos');
}

/**
 * `wbsearchentities` busca por etiqueta y alias exactos, no por texto libre:
 * «One Piece manga» no devuelve nada y «One Piece» sí. Por eso se consulta el
 * título, no una frase, y se prueba en español y en inglés.
 */
export function searchUrl(query: string, language = 'es'): string {
  const params = new URLSearchParams({
    action: 'wbsearchentities',
    search: query,
    language,
    uselang: language,
    type: 'item',
    limit: '10',
    format: 'json',
  });
  return `${API}?${params.toString()}`;
}

export function entitiesUrl(qids: readonly string[], withClaims: boolean): string {
  const params = new URLSearchParams({
    action: 'wbgetentities',
    ids: qids.join('|'),
    props: withClaims ? 'labels|descriptions|claims' : 'labels',
    languages: 'es|en|ja|fr|it|ko',
    format: 'json',
  });
  return `${API}?${params.toString()}`;
}

interface Snak {
  mainsnak?: { datavalue?: { value?: unknown } };
}

interface Entity {
  labels?: Record<string, { value: string }>;
  descriptions?: Record<string, { value: string }>;
  claims?: Record<string, Snak[]>;
}

function claimIds(claims: Record<string, Snak[]> | undefined, property: string): string[] {
  const out: string[] = [];
  for (const claim of claims?.[property] ?? []) {
    const value = claim.mainsnak?.datavalue?.value as { id?: string } | undefined;
    if (value?.id) out.push(value.id);
  }
  return out;
}

export function claimYear(claims: Record<string, Snak[]> | undefined, property: string): number | null {
  const years: number[] = [];
  for (const claim of claims?.[property] ?? []) {
    const value = claim.mainsnak?.datavalue?.value as { time?: string } | undefined;
    const match = value?.time?.match(/^[+-](\d{4})/);
    if (match?.[1]) years.push(Number(match[1]));
  }
  return years.length === 0 ? null : Math.min(...years);
}

/**
 * Año de la primera publicación. En una serie, Wikidata suele dejar P577 vacío
 * y poner la fecha en P571 (creación) o P580 (inicio), así que se prueban las
 * tres en ese orden y se toma la más antigua de la primera que exista.
 */
export function firstYear(claims: Record<string, Snak[]> | undefined): number | null {
  for (const property of ['P577', 'P571', 'P580']) {
    const year = claimYear(claims, property);
    if (year !== null) return year;
  }
  return null;
}

export function normalizeName(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Acepta si alguno de los autores esperados aparece entre los del elemento. */
export function authorsMatch(expected: readonly string[], found: readonly string[]): boolean {
  if (expected.length === 0 || found.length === 0) return false;
  const haystack = found.map(normalizeName);
  return expected.some((name) => {
    const wanted = normalizeName(name);
    if (haystack.includes(wanted)) return true;
    const parts = wanted.split(' ').filter((part) => part.length > 3);
    return parts.some((part) => haystack.some((candidate) => candidate.includes(part)));
  });
}

/**
 * Clases que NO son la obra impresa, aunque compartan autoría: adaptaciones a
 * televisión, cine, anime o videojuego. Sin esta exclusión, «Invencible»
 * aceptaba la serie de televisión de Robert Kirkman en vez del cómic.
 */
const ADAPTATION_LABEL = /televis|pel[ií]cula|film|anime|videojuego|video game|animated|animaci[óo]n|serie de tv/i;

const NOT_THE_WORK = new Set([
  'Q5398426', // serie de televisión
  'Q581714', // serie de animación
  'Q63952888', // serie de anime
  'Q1107', // anime
  'Q11424', // película
  'Q24869', // largometraje
  'Q202866', // película de animación
  'Q7889', // videojuego
  'Q21191270', // episodio de serie
  'Q15416', // programa de televisión
  'Q1261214', // serie web
]);

export interface LabelLookup {
  (qids: readonly string[]): Promise<Map<string, string>>;
}

function labelOf(entity: Entity | undefined, fallback: string): string {
  const labels = entity?.labels;
  return (
    labels?.['es']?.value ??
    labels?.['en']?.value ??
    labels?.['ja']?.value ??
    labels?.['fr']?.value ??
    labels?.['it']?.value ??
    labels?.['ko']?.value ??
    fallback
  );
}

/**
 * Busca la obra y acepta el primer candidato cuyo autor coincida.
 * Pide todos los candidatos en una sola llamada y todas las etiquetas de
 * personas en otra, para no agotar el límite de la API.
 */
export async function lookupWork(
  key: string,
  queries: readonly string[],
  expectedAuthors: readonly string[],
  fetcher: Fetcher = politeFetch,
): Promise<LookupResult> {
  for (const [index, query] of queries.entries()) {
    const language = index % 2 === 0 ? 'es' : 'en';
    const result = await lookupOnce(key, query, language, expectedAuthors, fetcher);
    if (result.hit) return result;
    if (index === queries.length - 1) return result;
  }
  return { key, query: queries[0] ?? '', hit: null, decision: 'sin consultas que probar' };
}

async function lookupOnce(
  key: string,
  query: string,
  language: string,
  expectedAuthors: readonly string[],
  fetcher: Fetcher,
): Promise<LookupResult> {
  const search = (await fetcher(searchUrl(query, language))) as { search?: Array<{ id: string }> };
  const candidates = (search.search ?? []).map((entry) => entry.id).slice(0, 8);
  if (candidates.length === 0) {
    return { key, query, hit: null, decision: `sin candidatos para «${query}» (${language})` };
  }

  const payload = (await fetcher(entitiesUrl(candidates, true))) as {
    entities?: Record<string, Entity>;
  };
  const entities = payload.entities ?? {};

  // Todas las personas de todos los candidatos, en una sola petición.
  const peopleIds = new Set<string>();
  for (const qid of candidates) {
    const claims = entities[qid]?.claims;
    for (const id of [...claimIds(claims, 'P50'), ...claimIds(claims, 'P170')]) peopleIds.add(id);
    for (const id of claimIds(claims, 'P123')) peopleIds.add(id);
    // Las clases entran en el mismo lote: su etiqueta delata las adaptaciones.
    for (const id of claimIds(claims, 'P31')) peopleIds.add(id);
  }
  const labels = new Map<string, string>();
  const ids = [...peopleIds];
  for (let index = 0; index < ids.length; index += MAX_IDS_PER_CALL) {
    const chunk = ids.slice(index, index + MAX_IDS_PER_CALL);
    if (chunk.length === 0) break;
    const response = (await fetcher(entitiesUrl(chunk, false))) as { entities?: Record<string, Entity> };
    for (const qid of chunk) labels.set(qid, labelOf(response.entities?.[qid], qid));
  }

  const rejected: string[] = [];
  for (const qid of candidates) {
    const entity = entities[qid];
    if (!entity) continue;
    const claims = entity.claims;
    const authorQids = [...claimIds(claims, 'P50'), ...claimIds(claims, 'P170')];
    const authorLabels = authorQids.map((id) => labels.get(id) ?? id);
    const instanceOf = claimIds(claims, 'P31');

    // La identidad se decide por autoría: es la señal fuerte. La clase se
    // registra para poder revisarla, pero no descarta por sí sola.
    if (!authorsMatch(expectedAuthors, authorLabels)) {
      rejected.push(`${qid}: autores ${authorLabels.join('/') || 'sin autor'}`);
      continue;
    }
    const adaptation = instanceOf.find(
      (id) => NOT_THE_WORK.has(id) || ADAPTATION_LABEL.test(labels.get(id) ?? ''),
    );
    if (adaptation) {
      rejected.push(`${qid}: es una adaptación, no la obra (${labels.get(adaptation) ?? adaptation})`);
      continue;
    }

    const publisherQid = claimIds(claims, 'P123')[0] ?? null;
    return {
      key,
      query,
      decision: `aceptado por autoría: ${authorLabels.join(', ')}`,
      hit: {
        qid,
        label: labelOf(entity, qid),
        description: entity.descriptions?.['es']?.value ?? entity.descriptions?.['en']?.value ?? null,
        firstPublishedYear: firstYear(claims),
        publisherQid,
        publisherLabel: publisherQid ? (labels.get(publisherQid) ?? null) : null,
        authorQids,
        authorLabels,
        instanceOf,
        url: `https://www.wikidata.org/wiki/${qid}`,
      },
    };
  }
  return { key, query, hit: null, decision: `ningún candidato válido — ${rejected.join(' · ')}` };
}
