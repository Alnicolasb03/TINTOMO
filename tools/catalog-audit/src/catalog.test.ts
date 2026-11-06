import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { auditConnector } from './audit.ts';
import { userAgent } from './config.ts';
import { HttpClient, HttpError, percentile, RequestBudgetExceeded } from './lib/http.ts';
import { hyphenationCandidates, isValidIsbn10, isValidIsbn13, toIsbn13 } from './lib/isbn.ts';
import { buildReview, integrityIssues } from './review.ts';
import { assess, creatorsOverlap, normalizeText, publisherMatches, titleSimilarity } from './lib/match.ts';
import { combined, coverage, csvCell, toCsv } from './metrics.ts';
import { DilveConnector } from './providers/dilve.ts';
import { GcdConnector, isSpanishSeries } from './providers/gcd.ts';
import { GoogleBooksConnector, parseVolume } from './providers/googlebooks.ts';
import { MetronConnector } from './providers/metron.ts';
import { OpenLibraryConnector, parseBooksEntry, parseSearchDoc } from './providers/openlibrary.ts';
import { isbnQuery, parseIsbnRows, searchQueries } from './providers/wikidata.ts';
import { validateSample } from './sample.ts';
import type { Connector, ProviderOutcome, SampleReference, SourceRecord } from './types.ts';

/** Datos sintéticos de prueba: no describen publicaciones reales. */
const ISBN = '9788400000004';

function reference(overrides: Partial<SampleReference> = {}): SampleReference {
  return {
    id: 'T-1',
    segment: 'manga',
    workTitle: 'Obra de prueba',
    workTitleEs: 'Obra de prueba',
    creators: ['Ana Pérez'],
    publicationKind: 'tomo',
    volumeLabel: null,
    edition: { title: 'Obra de prueba 1', publisher: 'Editorial Ejemplo', year: 2020, isbn: ISBN, format: null, isReissue: false },
    evidence: [{ url: 'https://editorial.example/obra', sourceType: 'editorial', checkedOn: '2026-11-05', observed: ['isbn'] }],
    verification: 'verificada',
    notes: '',
    ...overrides,
  };
}

function record(overrides: Partial<SourceRecord> = {}): SourceRecord {
  return {
    provider: 'test', externalId: 'x1', url: 'https://example.test/x1', kind: 'edition',
    title: 'Obra de prueba', creators: ['Ana Pérez'], publisher: 'Ejemplo', year: 2020,
    isbns: [ISBN], language: null, ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

function fakeClient(responses: Response[], overrides = {}) {
  let clock = 0;
  const sleeps: number[] = [];
  const urls: string[] = [];
  const requestHeaders: Record<string, string>[] = [];
  const http = new HttpClient({
    minIntervalMs: 1_000,
    userAgent: 'test',
    fetchImpl: (async (url: string, init: RequestInit) => {
      urls.push(url);
      requestHeaders.push(init.headers as Record<string, string>);
      const next = responses.shift();
      if (!next) throw new Error('sin respuesta');
      return next;
    }) as typeof fetch,
    sleep: async (ms) => {
      sleeps.push(ms);
      clock += ms;
    },
    now: () => clock,
    ...overrides,
  });
  return { http, sleeps, urls, requestHeaders };
}

describe('ISBN', () => {
  it('valida dígitos de control', () => {
    assert.equal(isValidIsbn13('9780306406157'), true);
    assert.equal(isValidIsbn13('9780306406158'), false);
    assert.equal(isValidIsbn10('0306406152'), true);
    assert.equal(isValidIsbn10('0306406153'), false);
  });

  it('normaliza guiones y convierte ISBN-10', () => {
    assert.equal(toIsbn13('0-306-40615-2'), '9780306406157');
    assert.equal(toIsbn13('978-0-306-40615-7'), '9780306406157');
    assert.equal(toIsbn13('12345'), null);
  });

  it('genera particiones solo para grupos españoles', () => {
    const candidates = hyphenationCandidates('9788412345678');
    assert.equal(candidates.length, 6);
    assert.ok(candidates.includes('978-84-123-4567-8'));
    assert.deepEqual(hyphenationCandidates('9780306406157'), []);
    assert.equal(hyphenationCandidates('9791312345678').length, 6);
  });
});

describe('comparación', () => {
  it('normaliza acentos y puntuación', () => {
    assert.equal(normalizeText('¡Mortadelo, y Filemón!'), 'mortadelo y filemon');
  });

  it('ignora marcas de volumen en títulos', () => {
    assert.ok(titleSimilarity('Obra grande nº 3', 'Obra grande') >= 0.9);
    assert.ok(titleSimilarity('Obra grande', 'Otra cosa distinta') < 0.6);
    assert.equal(titleSimilarity('123', 'Obra'), 0);
  });

  it('regresión: un título corto no casa con otro mucho más largo que lo contiene', () => {
    assert.ok(titleSimilarity('Black Hole', 'A very luminous jet from the disruption of a star by a massive black hole') < 0.6);
    assert.ok(titleSimilarity('The Walking Dead', 'The Walking Dead: The Road to Woodbury') < 0.6);
    // Títulos reales de USA-021: la contención parcial aceptaba la novela derivada.
    assert.ok(titleSimilarity('The Walking Dead Book 1', 'The Walking Dead: The Road to Woodbury') < 0.6);
    assert.ok(titleSimilarity('The Walking Dead nº 01/08', 'The Walking Dead: The Road to Woodbury') < 0.6);
    assert.ok(titleSimilarity('The Walking Dead nº 01/08', 'The Walking Dead') >= 0.9);
    assert.ok(titleSimilarity('Trazo de tiza', 'Trazo de tiza. Edición 30 aniversario') >= 0.6);
  });

  it('regresión: un título solo numérico casa consigo mismo', () => {
    assert.equal(titleSimilarity('666', '666'), 1);
    assert.equal(titleSimilarity('666', '667'), 0);
  });

  it('compara autoría por apellidos en cualquier orden', () => {
    assert.equal(creatorsOverlap(['Ana Pérez'], ['PEREZ, Ana']), true);
    assert.equal(creatorsOverlap(['Ana Pérez'], ['Luis Gómez']), false);
    assert.equal(creatorsOverlap([], ['Luis Gómez']), null);
  });

  it('regresión: otra escritura o autoría genérica no es comparable, ni un conflicto', () => {
    assert.equal(creatorsOverlap(['Eiichiro Oda'], ['尾田栄一郎']), null);
    assert.equal(creatorsOverlap(['Osamu Tezuka'], ['手塚 治虫', 'Ana Pérez']), null);
    assert.equal(creatorsOverlap(['Varios autores'], ['Various']), null);
  });

  it('ignora palabras genéricas de editorial', () => {
    assert.equal(publisherMatches('Editorial Ejemplo', 'Ejemplo Comics'), true);
    assert.equal(publisherMatches('Ediciones Uno', 'Ediciones Dos'), false);
    assert.equal(publisherMatches(null, 'Ejemplo'), null);
  });
});

describe('assess', () => {
  it('acepta ISBN con título compatible como edición exacta', () => {
    const { assessment } = assess(reference(), [record()], []);
    assert.equal(assessment.exactEdition, true);
    assert.equal(assessment.matchedBy, 'isbn');
    assert.equal(assessment.publisherMatch, true);
    assert.equal(assessment.conflicts.length, 0);
  });

  it('trata un ISBN con otro título como falso positivo', () => {
    const { assessment, record: match } = assess(reference(), [record({ title: 'Manual de fontanería' })], []);
    assert.equal(assessment.workFound, false);
    assert.equal(assessment.falsePositives, 1);
    assert.equal(match, null);
  });

  it('registra conflictos de campos sin rechazar la edición', () => {
    const { assessment } = assess(reference(), [record({ year: 1999, publisher: 'Otra Casa' })], []);
    assert.equal(assessment.exactEdition, true);
    assert.equal(assessment.yearMatch, false);
    assert.equal(assessment.conflicts.length, 2);
  });

  it('cuenta duplicados para un mismo ISBN', () => {
    const { assessment } = assess(reference(), [record(), record({ externalId: 'x2' })], []);
    assert.equal(assessment.duplicates, 1);
  });

  it('una obra por título no es edición exacta sin el ISBN', () => {
    const { assessment } = assess(reference(), [], [record({ kind: 'work', isbns: [] })]);
    assert.equal(assessment.workFound, true);
    assert.equal(assessment.exactEdition, false);
    assert.equal(assessment.matchedBy, 'title');
  });

  it('una obra que lista el ISBN sí es edición exacta', () => {
    const { assessment } = assess(reference(), [], [record({ kind: 'work' })]);
    assert.equal(assessment.exactEdition, true);
  });

  it('rechaza título igual con autoría incompatible', () => {
    const { assessment } = assess(reference(), [], [record({ creators: ['Luis Gómez'], isbns: [] })]);
    assert.equal(assessment.workFound, false);
    assert.equal(assessment.falsePositives, 1);
  });

  it('acepta series sin créditos solo con editorial coincidente y no evalúa edición', () => {
    const series = record({ kind: 'series', creators: [], isbns: [], publisher: 'Ejemplo' });
    const { assessment } = assess(reference(), [], [series]);
    assert.equal(assessment.workFound, true);
    assert.equal(assessment.exactEdition, null);

    const other = assess(reference(), [], [{ ...series, publisher: 'Otra' }]);
    assert.equal(other.assessment.workFound, false);
    assert.equal(other.assessment.exactEdition, null);
  });

  it('regresión: un ISBN exacto admite un subtítulo largo', () => {
    const long = record({ title: 'Obra de prueba: una historia con un subtítulo bastante largo' });
    const { assessment } = assess(reference(), [long], []);
    assert.equal(assessment.exactEdition, true);
    assert.equal(assessment.falsePositives, 0);
  });

  it('regresión: un registro de ISBN sin título no es falso positivo', () => {
    const { assessment } = assess(reference(), [record({ title: '' })], []);
    assert.equal(assessment.falsePositives, 0);
    assert.deepEqual(assessment.conflicts, ['Registro del ISBN sin título']);
  });

  it('regresión: editorial y año de una obra no se comparan con los de la edición', () => {
    const work = record({ kind: 'work', publisher: 'Otra Casa', year: 1990, isbns: [] });
    const { assessment } = assess(reference(), [], [work]);
    assert.equal(assessment.workFound, true);
    assert.equal(assessment.publisherMatch, null);
    assert.equal(assessment.yearMatch, null);
  });

  it('sin resultados no encuentra nada', () => {
    const { assessment } = assess(reference(), [], []);
    assert.equal(assessment.workFound, false);
    assert.equal(assessment.exactEdition, false);
  });
});

describe('HttpClient', () => {
  it('respeta la separación mínima entre peticiones', async () => {
    const { http, sleeps } = fakeClient([jsonResponse({}), jsonResponse({})]);
    await http.getJson('https://a.test/1');
    await http.getJson('https://a.test/2');
    assert.deepEqual(sleeps, [1_000]);
  });

  it('devuelve null en 404', async () => {
    const { http } = fakeClient([jsonResponse({}, 404)]);
    assert.equal(await http.getJson('https://a.test/1'), null);
  });

  it('respeta Retry-After en 429 y reintenta', async () => {
    const { http, sleeps } = fakeClient([
      jsonResponse({}, 429, { 'retry-after': '7' }),
      jsonResponse({ ok: true }),
    ]);
    assert.deepEqual(await http.getJson('https://a.test/1'), { ok: true });
    assert.ok(sleeps.includes(7_000));
    assert.equal(http.stats.retries, 1);
  });

  it('abandona si Retry-After supera el máximo', async () => {
    const { http } = fakeClient([jsonResponse({}, 429, { 'retry-after': '9999' })]);
    await assert.rejects(http.getJson('https://a.test/1'), HttpError);
  });

  it('limita los reintentos en 5xx', async () => {
    const { http } = fakeClient([jsonResponse({}, 500), jsonResponse({}, 500), jsonResponse({}, 500)]);
    await assert.rejects(http.getJson('https://a.test/1'), (error: HttpError) => error.status === 500);
    assert.equal(http.stats.requests, 3);
  });

  it('no reintenta un 403', async () => {
    const { http } = fakeClient([jsonResponse({}, 403)]);
    await assert.rejects(http.getJson('https://a.test/1'), HttpError);
    assert.equal(http.stats.requests, 1);
  });

  it('impone el presupuesto de peticiones', async () => {
    const { http } = fakeClient([jsonResponse({}), jsonResponse({})], { maxRequests: 1 });
    await http.getJson('https://a.test/1');
    await assert.rejects(http.getJson('https://a.test/2'), RequestBudgetExceeded);
  });

  it('penaliza respuestas lentas', async () => {
    let clock = 0;
    const sleeps: number[] = [];
    const http = new HttpClient({
      minIntervalMs: 100,
      userAgent: 'test',
      slowResponse: { thresholdMs: 1_000, penaltyMs: 5_000 },
      fetchImpl: (async () => {
        clock += 2_000;
        return jsonResponse({});
      }) as unknown as typeof fetch,
      sleep: async (ms) => {
        sleeps.push(ms);
        clock += ms;
      },
      now: () => clock,
    });
    await http.getJson('https://a.test/1');
    await http.getJson('https://a.test/2');
    assert.deepEqual(sleeps, [5_000]);
  });

  it('calcula percentiles', () => {
    assert.equal(percentile([], 0.5), null);
    assert.equal(percentile([10, 20, 30, 40], 0.5), 20);
    assert.equal(percentile([10, 20, 30, 40], 0.95), 40);
  });
});

describe('conectores', () => {
  it('Open Library analiza ediciones y resultados de búsqueda', () => {
    const edition = parseBooksEntry({
      key: '/books/OL1M',
      title: 'Título',
      authors: [{ name: 'Ana' }],
      publishers: [{ name: 'Casa' }],
      publish_date: 'mayo de 2019',
      identifiers: { isbn_13: [ISBN] },
    });
    assert.equal(edition.year, 2019);
    assert.equal(edition.publisher, 'Casa');
    assert.deepEqual(edition.isbns, [ISBN]);
    assert.equal(parseSearchDoc({ key: '/works/OL1W', title: 'T' }).kind, 'work');
  });

  it('Open Library agrupa los ISBN en una petición por lote', async () => {
    const { http, urls } = fakeClient([jsonResponse({ [`ISBN:${ISBN}`]: { key: '/books/OL1M', title: 'T' } })]);
    const found = await new OpenLibraryConnector(http).fetchByIsbn([reference()]);
    assert.equal(urls.length, 1);
    assert.ok(urls[0]?.includes('bibkeys'));
    assert.equal(found.get(ISBN)?.length, 1);
  });

  it('Wikidata construye la consulta y agrupa autores por elemento', () => {
    assert.ok(isbnQuery(['978-84-1-234567-8']).includes('wdt:P212'));
    const row = {
      item: { value: 'http://www.wikidata.org/entity/Q1' },
      itemLabel: { value: 'Título' },
      isbn: { value: '978-84-0-000000-4' },
      date: { value: '2020-01-01T00:00:00Z' },
    };
    const grouped = parseIsbnRows([
      { ...row, authorLabel: { value: 'Ana' } },
      { ...row, authorLabel: { value: 'Luis' } },
    ]);
    const records = grouped.get(ISBN);
    assert.equal(records?.length, 1);
    assert.deepEqual(records?.[0]?.creators, ['Ana', 'Luis']);
    assert.equal(records?.[0]?.year, 2020);
  });

  it('Wikidata añade el apellido y quita el número final del título', () => {
    const queries = searchQueries(reference({ workTitle: 'Obra 1', workTitleEs: 'Otra obra', creators: ['Ana Pérez'] }));
    assert.deepEqual(queries, ['Obra Pérez', 'Otra obra Pérez']);
  });

  it('GCD filtra series en español y limita el subconjunto', async () => {
    assert.equal(isSpanishSeries({ api_url: 'a', name: 'n', language: 'es' }), true);
    assert.equal(isSpanishSeries({ api_url: 'a', name: 'n', language: 'en', country: 'us' }), false);

    const many = Array.from({ length: 25 }, (_, index) => reference({ id: `M-${index}` }));
    const { http } = fakeClient([]);
    assert.equal(new GcdConnector(http).selectReferences(many).length, 5);
  });

  it('regresión: GCD resuelve la editorial con caché y solo pide lo necesario', async () => {
    const series = { api_url: 'https://g.test/series/1/', name: 'Obra de prueba', language: 'es', publisher: 'https://g.test/publisher/9/' };
    const { http, urls } = fakeClient([
      jsonResponse({ results: [series, { ...series, api_url: 'https://g.test/series/2/' }] }),
      jsonResponse({ name: 'Ejemplo' }),
    ]);
    const records = await new GcdConnector(http).fetchByTitle(reference());
    assert.equal(urls.length, 2);
    assert.equal(records[1]?.publisher, 'Ejemplo');
    assert.equal(assess(reference(), [], records).assessment.workFound, true);
  });

  it('Google Books analiza volúmenes', () => {
    const volume = parseVolume({
      id: 'v1',
      volumeInfo: { title: 'T', publishedDate: '2015-03', industryIdentifiers: [{ identifier: ISBN }] },
    });
    assert.equal(volume.year, 2015);
    assert.deepEqual(volume.isbns, [ISBN]);
  });

  it('las fuentes con credenciales quedan omitidas sin ellas', () => {
    const { http } = fakeClient([]);
    assert.match(new MetronConnector(http, {}).unavailableReason() ?? '', /Metron/);
    assert.match(new GoogleBooksConnector(http, {}).unavailableReason() ?? '', /clave/);
    assert.match(new DilveConnector().unavailableReason(), /credenciales/);
    assert.equal(new MetronConnector(http, { METRON_USERNAME: 'u', METRON_PASSWORD: 'p' }).unavailableReason(), null);
  });
});

describe('auditConnector', () => {
  const base: Connector = {
    name: 'fake',
    unavailableReason: () => null,
    fetchByTitle: async () => [],
  };

  it('marca como omitidas las referencias de una fuente no disponible', async () => {
    const results = await auditConnector(new DilveConnector(), [reference()]);
    assert.equal(results[0]?.status, 'skipped');
    assert.equal(results[0]?.assessment, null);
  });

  it('un error en una referencia no detiene el resto', async () => {
    let calls = 0;
    const flaky: Connector = {
      ...base,
      fetchByTitle: async () => {
        calls += 1;
        if (calls === 1) throw new Error('caída');
        return [];
      },
    };
    const results = await auditConnector(flaky, [reference({ id: 'A' }), reference({ id: 'B' })]);
    assert.deepEqual(results.map((item) => item.status), ['error', 'evaluated']);
  });

  it('no consulta por título tras una coincidencia exacta de ISBN', async () => {
    let titleCalls = 0;
    const connector: Connector = {
      ...base,
      fetchByIsbn: async () => new Map([[ISBN, [record()]]]),
      fetchByTitle: async () => {
        titleCalls += 1;
        return [];
      },
    };
    const results = await auditConnector(connector, [reference()]);
    assert.equal(titleCalls, 0);
    assert.equal(results[0]?.assessment?.exactEdition, true);
  });

  it('omite las referencias restantes al agotar el presupuesto', async () => {
    const limited: Connector = {
      ...base,
      fetchByTitle: async () => {
        throw new RequestBudgetExceeded(1);
      },
    };
    const results = await auditConnector(limited, [reference({ id: 'A' }), reference({ id: 'B' })]);
    assert.deepEqual(results.map((item) => item.status), ['error', 'skipped']);
  });
});

describe('métricas y exportación', () => {
  const evaluated = (id: string, workFound: boolean, exactEdition: boolean | null): ProviderOutcome => ({
    referenceId: id,
    segment: 'manga',
    provider: 'p',
    status: 'evaluated',
    record: null,
    candidateCount: 0,
    note: null,
    fetchedAt: '2026-11-05T00:00:00.000Z',
    assessment: {
      workFound, exactEdition, matchedBy: null, creatorsMatch: null, publisherMatch: null,
      yearMatch: null, falsePositives: 0, duplicates: 0, conflicts: [],
    },
  });

  it('excluye de los denominadores lo omitido y lo no evaluable', () => {
    const skipped: ProviderOutcome = { ...evaluated('C', false, false), status: 'skipped', assessment: null };
    const metrics = coverage([evaluated('A', true, true), evaluated('B', true, null), skipped]);
    assert.deepEqual(metrics.work, { hits: 2, total: 2, percent: 100 });
    assert.deepEqual(metrics.exactEdition, { hits: 1, total: 1, percent: 100 });
    assert.equal(metrics.skipped, 1);
  });

  it('sin evaluaciones no inventa un porcentaje', () => {
    assert.equal(coverage([]).work.percent, null);
  });

  it('combina fuentes por referencia', () => {
    const result = combined([
      evaluated('A', false, false),
      { ...evaluated('A', true, true), provider: 'q' },
      evaluated('B', false, false),
    ]);
    assert.equal(result.references, 2);
    assert.equal(result.work.hits, 1);
  });

  it('escapa celdas CSV', () => {
    assert.equal(csvCell('a,"b"'), '"a,""b"""');
    assert.equal(csvCell(null), '');
    assert.equal(toCsv([evaluated('A', true, true)]).trim().split('\n').length, 2);
  });
});

describe('validación de la muestra', () => {
  it('acepta una referencia correcta', () => {
    const valid = reference({ edition: { ...reference().edition, isbn: '9780306406157' } });
    assert.deepEqual(validateSample([valid]).issues, []);
  });

  it('detecta dígito de control, duplicados y evidencia circular', () => {
    const bad = reference({
      edition: { ...reference().edition, isbn: '9780306406158' },
      evidence: [{ url: 'https://openlibrary.org/x', sourceType: 'otro', checkedOn: '', observed: [] }],
    });
    const problems = validateSample([bad, bad]).issues.map((issue) => issue.problem).join(' ');
    assert.match(problems, /dígito de control/);
    assert.match(problems, /circular/);
    assert.match(problems, /repetido/);
  });

  it('no admite verificada sin ISBN', () => {
    const noIsbn = reference({ edition: { ...reference().edition, isbn: null } });
    assert.equal(validateSample([noIsbn]).issues.length, 1);
  });
});

describe('User-Agent', () => {
  it('no incluye contacto salvo que se configure', () => {
    assert.doesNotMatch(userAgent({}), /@/);
    assert.match(userAgent({ CATALOG_AUDIT_CONTACT: 'x@example.test' }), /x@example\.test/);
  });
});

describe('revisión de resultados', () => {
  const reference = (id: string, workTitle: string, isbn: string): SampleReference => ({
    id,
    segment: 'gn',
    workTitle,
    workTitleEs: null,
    creators: [],
    publicationKind: 'tomo',
    volumeLabel: null,
    edition: { title: workTitle, publisher: null, year: null, isbn, format: null, isReissue: false },
    evidence: [],
    verification: 'verificada',
    notes: '',
  });
  const found = (id: string, isbns: string[]): ProviderOutcome => ({
    referenceId: id,
    segment: 'gn',
    provider: 'fuente',
    status: 'evaluated',
    candidateCount: 1,
    note: null,
    fetchedAt: '2026-01-01T00:00:00.000Z',
    record: {
      provider: 'fuente',
      externalId: 'R1',
      url: '',
      kind: 'edition',
      title: 'Obra',
      creators: [],
      publisher: null,
      year: null,
      isbns,
      language: null,
    },
    assessment: {
      workFound: true,
      exactEdition: true,
      matchedBy: 'isbn',
      creatorsMatch: null,
      publisherMatch: null,
      yearMatch: null,
      falsePositives: 0,
      duplicates: 0,
      conflicts: [],
    },
  });

  it('cuenta aparte las referencias y las obras distintas', () => {
    const sample = [reference('A', 'Obra', '9788400000004'), reference('B', 'obra', '9788400000011')];
    const result = buildReview(sample, [found('A', ['9788400000004']), found('B', ['9788400000011'])]);
    assert.equal(result.sample.verified, 2);
    assert.equal(result.sample.distinctWorksVerified, 1);
    assert.equal(result.combined.referencesWithWork.hits, 2);
    assert.equal(result.combined.distinctWorks.hits, 1);
    assert.deepEqual(result.integrityIssues, []);
  });

  it('detecta una edición exacta cuyo registro lleva otro ISBN', () => {
    const issues = integrityIssues([reference('A', 'Obra', '9788400000004')], [found('A', ['9788400000011'])]);
    assert.equal(issues.length, 1);
  });
});
