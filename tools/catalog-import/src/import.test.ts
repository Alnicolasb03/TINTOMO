import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { buildDataset, type SampleReference, type Selection } from './build.ts';
import { classifyCover, coverQuality, coverUrl, jpegSize, probeCovers, summarizeCovers } from './covers.ts';
import { entityId, personKey, uuidV5 } from './ids.ts';
import { isValidIsbn10, isValidIsbn13, isbn10ToIsbn13, mapFormat, mapPublicationKind, numberSortFrom } from './reference.ts';
import { buildImportSql, buildUndoSql } from './sql.ts';
import type { Dataset, WorkRecord } from './types.ts';
import { hasErrors, validateDataset, validateWork } from './validate.ts';
import { authorsMatch, claimYear, normalizeName, searchUrl } from './wikidata.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

function baseWork(overrides: Partial<WorkRecord> = {}): WorkRecord {
  return {
    key: 'obra-ejemplo',
    canonicalTitle: 'Obra ejemplo',
    originalLanguage: 'ja',
    countryOfOrigin: 'JP',
    firstPublishedYear: 1990,
    status: 'completed',
    titles: [{ title: 'Obra ejemplo', languageCode: 'es', kind: 'localized', isPrimary: true }],
    credits: [{ name: 'Autora Ejemplo', role: 'creator' }],
    originalPublisher: null,
    tradition: 'manga',
    demography: 'seinen',
    genres: ['drama'],
    wikidata: 'Q1',
    provenance: { firstPublishedYear: 'wikidata', canonicalTitle: 'tintomo-editorial' },
    evidence: [{ url: 'https://ejemplo.test/ficha', checkedOn: '2026-11-13', observed: ['title'] }],
    spanishEdition: null,
    ...overrides,
  };
}

// ── Identificadores deterministas ────────────────────────────────────────────

test('el mismo nombre natural produce siempre el mismo identificador', () => {
  assert.equal(entityId('work', 'one-piece'), entityId('work', 'one-piece'));
  assert.notEqual(entityId('work', 'one-piece'), entityId('work', 'berserk'));
  assert.notEqual(entityId('work', 'one-piece'), entityId('person', 'one-piece'));
});

test('el identificador tiene forma de UUID versión 5', () => {
  const id = entityId('work', 'one-piece');
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('uuidV5 coincide con el valor de referencia del RFC', () => {
  // Caso conocido: espacio DNS + «www.example.org».
  assert.equal(
    uuidV5('6ba7b810-9dad-11d1-80b4-00c04fd430c8', 'www.example.org'),
    '74738ff5-5367-5958-9aee-98fffdcd1876',
  );
});

test('la clave de persona ignora tildes, mayúsculas y puntuación', () => {
  assert.equal(personKey('Juan Díaz Canales'), personKey('juan diaz  canales'));
  assert.equal(personKey('Brian K. Vaughan'), 'brian k vaughan');
  assert.notEqual(personKey('Akira Toriyama'), personKey('Naoki Urasawa'));
});

// ── Validación ───────────────────────────────────────────────────────────────

test('un ISBN-13 con dígito de control incorrecto es un error', () => {
  const work = baseWork({
    spanishEdition: {
      sampleId: 'TST-001',
      publisher: 'Editorial Ejemplo',
      publicationKind: 'volume',
      numberLabel: null,
      numberSort: null,
      title: 'Obra ejemplo',
      year: 2020,
      isbn13: '9788468471526',
      format: 'paperback',
      editionLabel: null,
      isReissue: false,
      evidence: [{ url: 'https://ejemplo.test/ficha', checkedOn: '2026-11-13', observed: ['isbn'] }],
    },
  });
  const issues = validateWork(work);
  assert.ok(issues.some((issue) => issue.field === 'spanishEdition.isbn13' && issue.severity === 'error'));
});

test('el ISBN-10 de Invencible es válido y su ISBN-13 equivalente se calcula, pero no se da por bueno', () => {
  assert.equal(isValidIsbn10('8496587460'), true);
  assert.equal(isbn10ToIsbn13('8496587460'), '9788496587465');
  assert.equal(isValidIsbn10('8496587461'), false);
  assert.equal(isbn10ToIsbn13('8496587461'), null);
  assert.equal(isValidIsbn10('849658746X'), false);

  const work = baseWork({
    spanishEdition: {
      sampleId: 'TST-10',
      publisher: 'Editorial Ejemplo',
      publicationKind: 'volume',
      numberLabel: null,
      numberSort: null,
      title: 'Obra',
      year: 2007,
      isbn13: null,
      isbn10: '8496587460',
      format: null,
      editionLabel: null,
      isReissue: null,
      evidence: [{ url: 'https://ejemplo.test/f', checkedOn: '2026-11-14', observed: ['isbn'] }],
    },
  });
  const issues = validateWork(work);
  assert.equal(hasErrors(issues), false);
  const aviso = issues.find((issue) => issue.field === 'spanishEdition.isbn10');
  assert.ok(aviso?.message.includes('9788496587465'));
  assert.ok(aviso?.message.includes('sin confirmarlo'));

  // El SQL lo guarda como isbn10, nunca como isbn13.
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-14', works: [work] });
  assert.ok(plan.sql.includes("'isbn10', '8496587460'"));
  assert.ok(!plan.sql.includes('9788496587465'));
});

test('un ISBN-10 con dígito de control incorrecto es un error', () => {
  const work = baseWork({
    spanishEdition: {
      sampleId: 'TST-11',
      publisher: 'E',
      publicationKind: 'volume',
      numberLabel: null,
      numberSort: null,
      title: 'Obra',
      year: 2007,
      isbn13: null,
      isbn10: '8496587461',
      format: null,
      editionLabel: null,
      isReissue: null,
      evidence: [{ url: 'https://ejemplo.test/f', checkedOn: '2026-11-14', observed: ['isbn'] }],
    },
  });
  assert.ok(validateWork(work).some((issue) => issue.field === 'spanishEdition.isbn10' && issue.severity === 'error'));
});

test('un ISBN-13 real se acepta', () => {
  assert.equal(isValidIsbn13('9788468471525'), true);
  assert.equal(isValidIsbn13('978-84-6847-152-5'), true);
  assert.equal(isValidIsbn13('9788468471526'), false);
  assert.equal(isValidIsbn13('123'), false);
});

test('un año fuera de rango es un error y un año sin procedencia también', () => {
  assert.ok(validateWork(baseWork({ firstPublishedYear: 1500 })).some((i) => i.severity === 'error'));
  assert.ok(
    validateWork(baseWork({ provenance: { canonicalTitle: 'tintomo-editorial' } })).some(
      (issue) => issue.field === 'firstPublishedYear' && issue.severity === 'error',
    ),
  );
});

test('una obra sin año verificado se importa con aviso, no con error', () => {
  const issues = validateWork(
    baseWork({ firstPublishedYear: null, provenance: { canonicalTitle: 'tintomo-editorial' } }),
  );
  assert.equal(hasErrors(issues), false);
  assert.ok(issues.some((issue) => issue.field === 'firstPublishedYear' && issue.severity === 'warning'));
});

test('un idioma, un país, un género o un papel desconocidos son errores', () => {
  assert.ok(validateWork(baseWork({ originalLanguage: 'xx' })).some((i) => i.severity === 'error'));
  assert.ok(validateWork(baseWork({ countryOfOrigin: 'IR' })).some((i) => i.severity === 'error'));
  assert.ok(validateWork(baseWork({ genres: ['inventado'] })).some((i) => i.severity === 'error'));
  assert.ok(
    validateWork(baseWork({ credits: [{ name: 'X', role: 'inventado' as never }] })).some(
      (i) => i.severity === 'error',
    ),
  );
});

test('dos títulos principales en el mismo idioma son un error', () => {
  const issues = validateWork(
    baseWork({
      titles: [
        { title: 'A', languageCode: 'es', kind: 'localized', isPrimary: true },
        { title: 'B', languageCode: 'es', kind: 'alternative', isPrimary: true },
      ],
    }),
  );
  assert.ok(issues.some((issue) => issue.field === 'titles' && issue.severity === 'error'));
});

test('una edición española sin procedencia no se importa', () => {
  const issues = validateWork(
    baseWork({
      spanishEdition: {
        sampleId: 'TST-002',
        publisher: 'Editorial Ejemplo',
        publicationKind: 'volume',
        numberLabel: null,
        numberSort: null,
        title: 'Obra ejemplo',
        year: 2020,
        isbn13: null,
        format: null,
        editionLabel: null,
        isReissue: null,
        evidence: [],
      },
    }),
  );
  assert.ok(issues.some((issue) => issue.field === 'spanishEdition.evidence' && issue.severity === 'error'));
});

test('dos obras con el mismo ISBN son un error de deduplicación', () => {
  const edition = {
    sampleId: 'TST-003',
    publisher: 'Editorial Ejemplo',
    publicationKind: 'volume' as const,
    numberLabel: null,
    numberSort: null,
    title: 'Obra',
    year: 2020,
    isbn13: '9788468471525',
    format: null,
    editionLabel: null,
    isReissue: null,
    evidence: [{ url: 'https://ejemplo.test/f', checkedOn: '2026-11-13', observed: ['isbn'] }],
  };
  const dataset: Dataset = {
    version: '0',
    generatedOn: '2026-11-13',
    works: [
      baseWork({ key: 'uno', spanishEdition: edition }),
      baseWork({ key: 'dos', spanishEdition: edition }),
    ],
  };
  assert.ok(
    validateDataset(dataset).some((issue) => issue.message.includes('serían dos ediciones iguales')),
  );
});

test('dos obras con la misma clave natural son un error', () => {
  const dataset: Dataset = {
    version: '0',
    generatedOn: '2026-11-13',
    works: [baseWork({ key: 'repetida' }), baseWork({ key: 'repetida' })],
  };
  assert.ok(validateDataset(dataset).some((issue) => issue.message === 'clave natural repetida'));
});

// ── Conversión desde la muestra de CAT-01 ────────────────────────────────────

test('los formatos y tipos de CAT-01 se traducen al esquema', () => {
  assert.equal(mapFormat('Rústica sin solapas con sobrecubierta'), 'paperback');
  assert.equal(mapFormat('cartoné'), 'hardcover');
  assert.equal(mapFormat('tapa dura'), 'hardcover');
  assert.equal(mapFormat('Rústica con solapas'), 'paperback_flaps');
  assert.equal(mapFormat('algo que no conocemos'), null);
  assert.equal(mapPublicationKind('tomo'), 'volume');
  assert.equal(mapPublicationKind('recopilatorio'), 'omnibus');
  assert.equal(mapPublicationKind('desconocido'), null);
  assert.equal(numberSortFrom('Nº 001'), 1);
  assert.equal(numberSortFrom('Tomo 1'), 1);
  assert.equal(numberSortFrom(null), null);
});

test('una referencia parcial de CAT-01 aporta la obra pero no la edición', () => {
  const selection: Selection = {
    key: 'obra-parcial',
    sampleId: 'TST-P',
    canonicalTitle: 'Obra parcial',
    originalLanguage: 'es',
    countryOfOrigin: 'ES',
    status: 'completed',
    tradition: 'comic_spanish',
    demography: null,
    genres: ['drama'],
    titles: [{ title: 'Obra parcial', languageCode: 'es', kind: 'original', isPrimary: true }],
    credits: [{ name: 'Autor', role: 'creator' }],
    wikidataQuery: 'obra parcial',
  };
  const sample: SampleReference = {
    id: 'TST-P',
    workTitleEs: 'Obra parcial',
    publicationKind: 'tomo',
    volumeLabel: null,
    verification: 'parcial',
    edition: { title: 'Obra parcial', publisher: 'E', year: 2000, isbn: '9788468471525', format: 'rústica', isReissue: false },
    evidence: [{ url: 'https://ejemplo.test/p', checkedOn: '2026-11-13', observed: ['title'] }],
  };
  const dataset = buildDataset([selection], [sample], [], '2026-11-13');
  assert.equal(dataset.works[0]?.spanishEdition, null);
  assert.match(dataset.works[0]?.notes ?? '', /parcial/);
});

test('sin confirmación de Wikidata no se inventa ni año ni identificador', () => {
  const selection: Selection = {
    key: 'obra-sin-wikidata',
    sampleId: 'TST-W',
    canonicalTitle: 'Obra',
    originalLanguage: 'es',
    countryOfOrigin: 'ES',
    status: null,
    tradition: 'comic_spanish',
    demography: null,
    genres: [],
    titles: [{ title: 'Obra', languageCode: 'es', kind: 'original', isPrimary: true }],
    credits: [{ name: 'Autor', role: 'creator' }],
    wikidataQuery: 'obra',
  };
  const sample: SampleReference = {
    id: 'TST-W',
    workTitleEs: 'Obra',
    publicationKind: 'tomo',
    volumeLabel: null,
    verification: 'verificada',
    edition: { title: 'Obra', publisher: 'E', year: 2000, isbn: null, format: null, isReissue: null },
    evidence: [{ url: 'https://ejemplo.test/w', checkedOn: '2026-11-13', observed: ['title'] }],
  };
  const dataset = buildDataset([selection], [sample], [], '2026-11-13');
  assert.equal(dataset.works[0]?.wikidata, null);
  assert.equal(dataset.works[0]?.firstPublishedYear, null);
  assert.equal(dataset.works[0]?.provenance['firstPublishedYear'], undefined);
});

// ── SQL ──────────────────────────────────────────────────────────────────────

test('el SQL de importación es idempotente y no toca datos de personas', () => {
  const dataset: Dataset = { version: '0', generatedOn: '2026-11-13', works: [baseWork()] };
  const plan = buildImportSql(dataset);
  const statements = plan.sql
    .split(';\n')
    .map((statement) => statement.trim())
    .filter((statement) => statement.startsWith('insert into'));
  assert.ok(statements.length > 0);
  for (const statement of statements) assert.match(statement, /on conflict/);
  for (const table of ['reading_logs', 'profiles', 'copies', 'reviews', 'lists', 'wishlist_entries']) {
    assert.ok(!plan.sql.includes(table), `el importador no debe tocar ${table}`);
  }
});

test('el SQL marca las obras como publicadas y no de demostración', () => {
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-13', works: [baseWork()] });
  assert.match(plan.sql, /'published', false/);
  assert.ok(plan.sql.includes('is_fictional_demo'));
});

test('las comillas de los títulos se escapan', () => {
  const plan = buildImportSql({
    version: '0',
    generatedOn: '2026-11-13',
    works: [baseWork({ canonicalTitle: "L'Incal d'Alejandro" })],
  });
  assert.ok(plan.sql.includes("'L''Incal d''Alejandro'"));
});

test('el deshacer conserva las obras que alguien usa y nunca borra lecturas', () => {
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-13', works: [baseWork()] });
  const undo = buildUndoSql(plan);
  assert.ok(undo.includes("set catalog_state = 'withdrawn'"));
  assert.ok(undo.includes('from public.reading_logs'));
  assert.ok(!/delete\s+from\s+public\.reading_logs/.test(undo), 'el deshacer no borra lecturas');
  assert.ok(!/delete\s+from\s+public\.(profiles|reviews|copies|lists)/.test(undo));
  for (const table of ['favorite_works', 'wishlist_entries', 'copies', 'list_items', 'reviews']) {
    assert.ok(undo.includes(table), `el deshacer debe comprobar ${table}`);
  }
});

test('el deshacer solo nombra identificadores del propio plan', () => {
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-13', works: [baseWork()] });
  const undo = buildUndoSql(plan);
  const uuids = new Set(undo.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) ?? []);
  const known = new Set([
    ...plan.workIds,
    ...plan.personIds,
    ...plan.publisherIds,
    ...plan.seriesIds,
    ...plan.publicationIds,
    ...plan.editionIds,
    '00000000-0000-4000-8000-000000000000',
  ]);
  for (const id of uuids) assert.ok(known.has(id), `el deshacer menciona un identificador ajeno: ${id}`);
});

// ── Wikidata ─────────────────────────────────────────────────────────────────

test('la búsqueda de Wikidata se construye sin inyectar parámetros', () => {
  const url = searchUrl('One Piece & más');
  assert.ok(url.includes('search=One+Piece+%26+m%C3%A1s'));
  assert.ok(url.startsWith('https://www.wikidata.org/w/api.php?'));
});

test('el año se toma del más antiguo de los declarados', () => {
  const claims = {
    P577: [
      { mainsnak: { datavalue: { value: { time: '+1999-01-01T00:00:00Z' } } } },
      { mainsnak: { datavalue: { value: { time: '+1997-07-22T00:00:00Z' } } } },
    ],
  };
  assert.equal(claimYear(claims, 'P577'), 1997);
  assert.equal(claimYear({}, 'P577'), null);
});

test('solo se acepta un elemento si coincide algún autor', () => {
  assert.equal(authorsMatch(['Eiichiro Oda'], ['Eiichiro Oda']), true);
  assert.equal(authorsMatch(['Eiichiro Oda'], ['尾田栄一郎', 'Oda Eiichiro']), true);
  assert.equal(authorsMatch(['Eiichiro Oda'], ['Akira Toriyama']), false);
  assert.equal(authorsMatch([], ['Akira Toriyama']), false);
  assert.equal(normalizeName('Juanjo Guarnido'), 'juanjo guarnido');
});

// ── El conjunto real del repositorio ─────────────────────────────────────────

test('la selección del catálogo inicial apunta a referencias que existen en CAT-01', () => {
  const selections = JSON.parse(readFileSync(resolve(root, 'data', 'seleccion.json'), 'utf8')) as {
    works: Selection[];
  };
  const samples = JSON.parse(
    readFileSync(resolve(root, '..', 'catalog-audit', 'sample', 'sample.json'), 'utf8'),
  ) as SampleReference[];
  const ids = new Set(samples.map((sample) => sample.id));
  assert.ok(selections.works.length >= 20, 'el catálogo debe tener al menos 20 obras');
  assert.ok(selections.works.length <= 50, 'el catálogo no debe pasar de 50 obras');
  for (const work of selections.works) {
    if (work.sampleId !== undefined) {
      assert.ok(ids.has(work.sampleId), `${work.key} apunta a ${work.sampleId}, que no está en la muestra`);
      continue;
    }
    // Una obra verificada fuera de la muestra de CAT-01 trae su propia procedencia.
    assert.ok(
      work.edicionEspanola && work.edicionEspanola.evidence.length > 0,
      `${work.key} no está en la muestra de CAT-01 y tampoco trae edición española con procedencia`,
    );
  }
});

test('la selección cubre Marvel, DC, Image, shōnen, seinen y deportes', () => {
  const selections = JSON.parse(readFileSync(resolve(root, 'data', 'seleccion.json'), 'utf8')) as {
    works: Selection[];
  };
  const keys = new Set(selections.works.map((work) => work.key));
  for (const key of [
    'astonishing-spiderman-wolverine',
    'batman-year-one',
    'saga',
    'one-piece',
    'berserk',
    'slam-dunk',
  ]) {
    assert.ok(keys.has(key), `falta ${key} en la selección`);
  }
  const demographies = new Set(selections.works.map((work) => work.demography));
  assert.ok(demographies.has('shonen') && demographies.has('seinen') && demographies.has('shojo'));
  const traditions = new Set(selections.works.map((work) => work.tradition));
  assert.ok(traditions.has('manga') && traditions.has('comic_us') && traditions.has('comic_spanish'));
});

test('ninguna obra del catálogo inicial es ficticia', () => {
  const raw = readFileSync(resolve(root, 'data', 'seleccion.json'), 'utf8');
  assert.ok(!raw.includes('prueba de desarrollo'), 'el catálogo real no puede contener obras de prueba');
  assert.ok(!raw.includes('is_fictional_demo'));
});

// ── El año de la edición ─────────────────────────────────────────────────────

function workWithYear(year: number | null): WorkRecord {
  return baseWork({
    spanishEdition: {
      sampleId: 'TST-20',
      publisher: 'Editorial Ejemplo',
      publicationKind: 'volume',
      numberLabel: null,
      numberSort: null,
      title: 'Obra ejemplo',
      year,
      isbn13: null,
      isbn10: null,
      format: 'paperback',
      editionLabel: null,
      isReissue: false,
      evidence: [{ url: 'https://ejemplo.test/f', checkedOn: '2026-11-24', observed: ['year'] }],
    },
  });
}

test('el año verificado se guarda con precisión de año, no como un día cualquiera', () => {
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-24', works: [workWithYear(2007)] });
  const insert = plan.sql.split('\n').find((line) => line.startsWith('insert into public.editions'));
  assert.ok(insert, 'falta el insert de la edición');
  assert.ok(insert.includes("'2007-01-01', 'year'"), insert);
});

test('una edición sin año comprobado no inventa fecha ni precisión', () => {
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-24', works: [workWithYear(null)] });
  const insert = plan.sql.split('\n').find((line) => line.startsWith('insert into public.editions'));
  assert.ok(insert?.endsWith('null, null) on conflict (id) do nothing;'), insert);
  assert.ok(!plan.sql.includes('released_on ='), 'no debe actualizar una fecha que no existe');
});

test('a una edición ya importada se le completa el año sin pisar una fecha más precisa', () => {
  const plan = buildImportSql({ version: '0', generatedOn: '2026-11-24', works: [workWithYear(2007)] });
  const update = plan.sql.split('\n').find((line) => line.startsWith('update public.editions'));
  assert.ok(update, 'falta el update para las ediciones que ya existen');
  assert.match(update, /set released_on = '2007-01-01', released_precision = 'year'/);
  // Sin esta condición, el importador borraría un día verificado a mano.
  assert.match(update, /and released_on is null;$/);
});

// --- Portadas: disponibilidad en Open Library (DEMO-01 etapa C) ---

test('la URL de portada pide 404 en lugar de imagen en blanco', () => {
  const url = coverUrl('9788468471525');
  assert.equal(url, 'https://covers.openlibrary.org/b/isbn/9788468471525-M.jpg?default=false');
  assert.ok(url.includes('default=false'), 'sin default=false no se distingue «no hay portada»');
});

test('clasificar respuestas de Open Library', () => {
  assert.equal(classifyCover(200, 27003), 'disponible');
  assert.equal(classifyCover(404, 0), 'sin-portada');
  assert.equal(classifyCover(403, 0), 'limitado', '403 es el límite de ritmo, no ausencia de portada');
  assert.equal(classifyCover(429, 0), 'limitado');
  // Una respuesta de 200 con casi nada dentro no acredita una portada.
  assert.equal(classifyCover(200, 120), 'indeterminado');
  assert.equal(classifyCover(0, 0), 'indeterminado');
});

test('la comprobación va en serie y no guarda ninguna imagen', async () => {
  const visited: string[] = [];
  const probes = await probeCovers(
    [
      { key: 'con-portada', isbn13: '9788468471525' },
      { key: 'sin-portada', isbn13: '9788411611398' },
    ],
    {
      pauseMs: 0,
      fetchImpl: (async (url: string) => {
        visited.push(String(url));
        const found = String(url).includes('9788468471525');
        return {
          status: found ? 200 : 404,
          arrayBuffer: async () => new ArrayBuffer(found ? 27003 : 0),
        } as unknown as Response;
      }) as unknown as typeof fetch,
    },
  );

  assert.equal(visited.length, 2, 'una petición por ISBN, en orden');
  assert.deepEqual(
    probes.map((probe) => probe.availability),
    ['disponible', 'sin-portada'],
  );
  assert.deepEqual(summarizeCovers(probes), {
    disponibles: 1,
    sinPortada: 1,
    limitados: 0,
    indeterminados: 0,
  });
});

test('ninguna obra del catálogo declara una portada como campo de la edición', () => {
  const dataset = JSON.parse(readFileSync(resolve(root, 'data', 'catalogo-inicial.json'), 'utf8')) as { works: Record<string, unknown>[] };
  for (const work of dataset.works) {
    const edition = work.spanishEdition as Record<string, unknown> | null;
    assert.ok(
      edition === null || !('coverUrl' in edition) && !('cover' in edition),
      `${String(work.key)} lleva una portada dentro de la edición; la portada es un recurso aparte`,
    );
  }
});

test('las medidas se leen de la cabecera JPEG, sin descodificar la imagen', () => {
  // JPEG mínimo: SOI, un APP0 que hay que saltar, y un SOF0 de 450 × 300.
  const jpeg = new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0xc2, 0x01, 0x2c, 0x03, 0x01, 0x11, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
  ]);
  assert.deepEqual(jpegSize(jpeg), { width: 300, height: 450 });
  // Lo que no es un JPEG no se adivina.
  assert.equal(jpegSize(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null);
  assert.equal(jpegSize(new Uint8Array([])), null);
});

test('la calidad de una portada se decide con una regla, no con una lista a mano', () => {
  const probe = (width: number | null, height: number | null, availability = 'disponible') =>
    ({ key: 'k', isbn13: '9788468471525', url: 'https://x', status: 200, bytes: 50000, availability, width, height }) as never;

  // Portada normal de Open Library.
  assert.equal(coverQuality(probe(313, 500)), null);
  // Watchmen: 100 × 150, una miniatura borrosa.
  assert.equal(coverQuality(probe(100, 150)), 'estrecha');
  // Batman: Año Uno: 500 × 500, un cuadrado con el título escrito, no una cubierta.
  assert.equal(coverQuality(probe(500, 500)), 'proporcion');
  // Haikyû!!, pequeña pero con proporción de cubierta.
  assert.equal(coverQuality(probe(143, 236)), 'estrecha');
  assert.equal(coverQuality(probe(220, 324)), null);
  assert.equal(coverQuality(probe(null, null)), 'sin-medidas');
  assert.equal(coverQuality(probe(313, 500, 'sin-portada')), 'no-disponible');
});
