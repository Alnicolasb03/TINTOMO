import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDataset, type SampleReference, type Selection, type WikidataConfirmation } from './build.ts';
import { buildCoverSql, buildCoverUndoSql } from './cover-sql.ts';
import { probeCovers, summarizeCovers, type CoverProbe, type CoverSize } from './covers.ts';
import { buildImportSql, buildUndoSql } from './sql.ts';
import type { Dataset } from './types.ts';
import { hasErrors, validateDataset } from './validate.ts';
import { lookupWork } from './wikidata.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const SAMPLE = resolve(root, '..', 'catalog-audit', 'sample', 'sample.json');
const SELECTION = resolve(root, 'data', 'seleccion.json');
const DATASET = resolve(root, 'data', 'catalogo-inicial.json');
const WIKIDATA = resolve(root, 'results', 'wikidata.json');
const SUBSETS = resolve(root, 'data', 'subconjuntos.json');
const COVERS = resolve(root, 'results', 'portadas-openlibrary.json');
const OUT_DIR = resolve(root, 'results');

interface Subset {
  readonly descripcion: string;
  readonly obras: readonly string[];
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function writeJson(path: string, value: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadSelections(): Selection[] {
  return readJson<{ works: Selection[] }>(SELECTION).works;
}

function loadConfirmations(): WikidataConfirmation[] {
  try {
    return readJson<{ confirmations: WikidataConfirmation[] }>(WIKIDATA).confirmations;
  } catch {
    return [];
  }
}

/** Consulta Wikidata obra a obra y guarda lo confirmado y lo rechazado. */
async function verifyWikidata(): Promise<void> {
  const selections = loadSelections();
  const confirmations: WikidataConfirmation[] = [];
  const log: {
    key: string;
    query: string;
    decision: string;
    qid: string | null;
    instanceOf?: readonly string[];
    label?: string | null;
  }[] = [];

  for (const selection of selections) {
    const authors = selection.credits.map((credit) => credit.name);
    // Se busca por título, que es lo que indexa Wikidata: el canónico, el
    // español, el original y, al final, la pista escrita a mano.
    const queries = [
      ...new Set([
        selection.canonicalTitle,
        selection.titles.find((title) => title.languageCode === 'es' && title.isPrimary === true)?.title,
        selection.titles.find((title) => title.kind === 'original')?.title,
        selection.titles.find((title) => title.kind === 'romanized')?.title,
        selection.wikidataQuery,
      ]),
    ].filter((query): query is string => typeof query === 'string' && query.length > 0);
    try {
      const result = await lookupWork(selection.key, queries, authors);
      log.push({
        key: selection.key,
        query: result.query,
        decision: result.decision,
        qid: result.hit?.qid ?? null,
        instanceOf: result.hit?.instanceOf ?? [],
        label: result.hit?.label ?? null,
      });
      confirmations.push({
        key: selection.key,
        qid: result.hit?.qid ?? null,
        firstPublishedYear: result.hit?.firstPublishedYear ?? null,
        publisherLabel: result.hit?.publisherLabel ?? null,
      });
      process.stdout.write(
        `${selection.key}: ${result.hit?.qid ?? 'sin confirmar'} (${result.hit?.firstPublishedYear ?? 'sin año'})\n`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log.push({ key: selection.key, query: selection.wikidataQuery, decision: `error: ${message}`, qid: null });
      confirmations.push({ key: selection.key, qid: null, firstPublishedYear: null, publisherLabel: null });
      process.stdout.write(`${selection.key}: ERROR ${message}\n`);
    }
  }

  writeJson(WIKIDATA, { checkedOn: today(), confirmations, log });
  const confirmed = confirmations.filter((item) => item.qid !== null).length;
  process.stdout.write(`\nConfirmadas ${confirmed} de ${confirmations.length} obras en Wikidata.\n`);
}

/**
 * Pregunta a Open Library qué ediciones del catálogo tendrían portada.
 * No descarga ninguna imagen: solo guarda el estado por ISBN como evidencia
 * para `docs/COVER_RIGHTS.md`.
 */
async function checkCovers(subsetName?: string, size: CoverSize = 'L'): Promise<void> {
  const dataset = composeDataset(subsetName);
  const targets = dataset.works
    .map((work) => ({ key: work.key, isbn13: work.spanishEdition?.isbn13 ?? null }))
    .filter((target): target is { key: string; isbn13: string } => target.isbn13 !== null);
  const sinIsbn = dataset.works.length - targets.length;

  const probes = await probeCovers(targets, {
    size,
    onResult: (probe) => process.stdout.write(`${probe.key}: ${probe.availability} (${probe.status})\n`),
  });
  const summary = summarizeCovers(probes);

  writeJson(COVERS, {
    checkedOn: today(),
    fuente: 'https://openlibrary.org/dev/docs/api/covers',
    tamano: size,
    nota: 'Disponibilidad técnica, no permiso de uso. La decisión de derechos está en docs/COVER_RIGHTS.md.',
    obrasSinIsbn: sinIsbn,
    resumen: summary,
    portadas: probes,
  });

  process.stdout.write(
    `\n${probes.length} ISBN comprobados · ${summary.disponibles} con portada · ` +
      `${summary.sinPortada} sin portada · ${summary.limitados} limitados · ` +
      `${summary.indeterminados} indeterminados\n` +
      `${sinIsbn} obras del catálogo no tienen ISBN que consultar.\n` +
      'Guardado en results/portadas-openlibrary.json. No se ha descargado ninguna imagen.\n',
  );
  if (summary.limitados > 0) process.exitCode = 1;
}

/**
 * Limita la selección a un subconjunto de `data/subconjuntos.json`.
 * Los identificadores no cambian: el mismo subconjunto aplicado después del
 * conjunto completo no duplica nada.
 */
function pickSubset(selections: readonly Selection[], name: string): Selection[] {
  const file = readJson<{ subconjuntos: Record<string, Subset> }>(SUBSETS);
  const subset = file.subconjuntos[name];
  if (!subset) {
    throw new Error(
      `No hay un subconjunto llamado «${name}». Hay: ${Object.keys(file.subconjuntos).join(', ')}`,
    );
  }
  const byKey = new Map(selections.map((selection) => [selection.key, selection]));
  const missing = subset.obras.filter((key) => !byKey.has(key));
  if (missing.length > 0) {
    throw new Error(`El subconjunto «${name}» pide obras que no están en la selección: ${missing.join(', ')}`);
  }
  process.stdout.write(`Subconjunto «${name}»: ${subset.obras.length} obras. ${subset.descripcion}\n\n`);
  return subset.obras.map((key) => byKey.get(key) as Selection);
}

function composeDataset(subsetName?: string): Dataset {
  const samples = readJson<SampleReference[]>(SAMPLE);
  const selections = subsetName ? pickSubset(loadSelections(), subsetName) : loadSelections();
  return buildDataset(selections, samples, loadConfirmations(), today());
}

function reportIssues(dataset: Dataset): boolean {
  const issues = validateDataset(dataset);
  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');
  for (const issue of errors) process.stdout.write(`ERROR  ${issue.workKey} · ${issue.field}: ${issue.message}\n`);
  for (const issue of warnings) process.stdout.write(`aviso  ${issue.workKey} · ${issue.field}: ${issue.message}\n`);
  process.stdout.write(
    `\n${dataset.works.length} obras · ${errors.length} errores · ${warnings.length} avisos\n`,
  );
  return !hasErrors(issues);
}

async function main(): Promise<void> {
  const command = process.argv[2];
  // --subconjunto <nombre> limita la importación a unas pocas obras.
  const subsetFlag = process.argv.indexOf('--subconjunto');
  const subset = subsetFlag === -1 ? undefined : process.argv[subsetFlag + 1];
  if (subsetFlag !== -1 && !subset) throw new Error('--subconjunto necesita un nombre');
  const suffix = subset ? `-${subset}` : '';

  if (command === 'verify-wikidata') {
    await verifyWikidata();
    return;
  }

  if (command === 'check-covers') {
    // --tamano S|M|L. L es el que usa la app: 180 px de ancho se ve pobre en un móvil.
    const sizeFlag = process.argv.indexOf('--tamano');
    const asked = sizeFlag === -1 ? 'L' : process.argv[sizeFlag + 1];
    if (asked !== 'S' && asked !== 'M' && asked !== 'L') throw new Error('--tamano acepta S, M o L');
    await checkCovers(subset, asked);
    return;
  }

  if (command === 'build-cover-sql') {
    const dataset = composeDataset();
    const file = readJson<{ checkedOn: string; portadas: CoverProbe[] }>(COVERS);
    const plan = buildCoverSql(dataset, file.portadas, file.checkedOn);
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(resolve(OUT_DIR, 'importar-portadas.sql'), plan.sql, 'utf8');
    writeFileSync(resolve(OUT_DIR, 'deshacer-portadas.sql'), buildCoverUndoSql(plan), 'utf8');
    for (const fuera of plan.descartadas) process.stdout.write(`fuera  ${fuera.workKey}: ${fuera.motivo}\n`);
    process.stdout.write(
      `\n${plan.rows.length} portadas enlazadas, ${plan.descartadas.length} descartadas.\n` +
        'SQL en results/importar-portadas.sql y results/deshacer-portadas.sql\n',
    );
    return;
  }

  if (command === 'validate') {
    const dataset = composeDataset(subset);
    if (!subset) writeJson(DATASET, dataset);
    if (!reportIssues(dataset)) process.exitCode = 1;
    return;
  }

  if (command === 'build-sql') {
    const dataset = composeDataset(subset);
    if (!subset) writeJson(DATASET, dataset);
    if (!reportIssues(dataset)) {
      process.stdout.write('\nNo se genera SQL: corrige los errores primero.\n');
      process.exitCode = 1;
      return;
    }
    const plan = buildImportSql(dataset);
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(resolve(OUT_DIR, `importar${suffix}.sql`), plan.sql, 'utf8');
    writeFileSync(resolve(OUT_DIR, `deshacer${suffix}.sql`), buildUndoSql(plan), 'utf8');
    writeJson(resolve(OUT_DIR, `plan${suffix}.json`), {
      subconjunto: subset ?? null,
      obras: dataset.works.map((work) => work.key),
      generatedOn: dataset.generatedOn,
      works: plan.workIds.length,
      people: plan.personIds.length,
      publishers: plan.publisherIds.length,
      series: plan.seriesIds.length,
      publications: plan.publicationIds.length,
      editions: plan.editionIds.length,
    });
    process.stdout.write(
      `\nSQL generado en results/importar${suffix}.sql y results/deshacer${suffix}.sql\n` +
        `${plan.workIds.length} obras, ${plan.personIds.length} personas, ${plan.publisherIds.length} editoriales, ` +
        `${plan.editionIds.length} ediciones.\n`,
    );
    return;
  }

  process.stdout.write(
    'Uso: tsx src/cli.ts <verify-wikidata|check-covers|build-cover-sql|validate|build-sql> [--subconjunto <nombre>]\n\n' +
      '  verify-wikidata  Confirma cada obra contra Wikidata y guarda results/wikidata.json\n' +
      '  check-covers     Pregunta a Open Library qué ISBN tienen portada. No descarga imágenes\n' +
      '                   --tamano S|M|L (L por omisión)\n' +
      '  build-cover-sql  Genera el SQL de las portadas enlazadas desde esa comprobación\n' +
      '  validate      Compone data/catalogo-inicial.json y lo comprueba\n' +
      '  build-sql        Genera results/importar.sql y results/deshacer.sql\n\n' +
      '  --subconjunto <nombre>  Limita a las obras de ese subconjunto de data/subconjuntos.json;\n' +
      '                          los archivos salen con el nombre al final (importar-<nombre>.sql).\n',
  );
  process.exitCode = 1;
}

await main();
