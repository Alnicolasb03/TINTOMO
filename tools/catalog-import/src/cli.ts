import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDataset, type SampleReference, type Selection, type WikidataConfirmation } from './build.ts';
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
const OUT_DIR = resolve(root, 'results');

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

function composeDataset(): Dataset {
  const samples = readJson<SampleReference[]>(SAMPLE);
  return buildDataset(loadSelections(), samples, loadConfirmations(), today());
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

  if (command === 'verify-wikidata') {
    await verifyWikidata();
    return;
  }

  if (command === 'validate') {
    const dataset = composeDataset();
    writeJson(DATASET, dataset);
    if (!reportIssues(dataset)) process.exitCode = 1;
    return;
  }

  if (command === 'build-sql') {
    const dataset = composeDataset();
    writeJson(DATASET, dataset);
    if (!reportIssues(dataset)) {
      process.stdout.write('\nNo se genera SQL: corrige los errores primero.\n');
      process.exitCode = 1;
      return;
    }
    const plan = buildImportSql(dataset);
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(resolve(OUT_DIR, 'importar.sql'), plan.sql, 'utf8');
    writeFileSync(resolve(OUT_DIR, 'deshacer.sql'), buildUndoSql(plan), 'utf8');
    writeJson(resolve(OUT_DIR, 'plan.json'), {
      generatedOn: dataset.generatedOn,
      works: plan.workIds.length,
      people: plan.personIds.length,
      publishers: plan.publisherIds.length,
      series: plan.seriesIds.length,
      publications: plan.publicationIds.length,
      editions: plan.editionIds.length,
    });
    process.stdout.write(
      `\nSQL generado en results/importar.sql y results/deshacer.sql\n` +
        `${plan.workIds.length} obras, ${plan.personIds.length} personas, ${plan.publisherIds.length} editoriales, ` +
        `${plan.editionIds.length} ediciones.\n`,
    );
    return;
  }

  process.stdout.write(
    'Uso: tsx src/cli.ts <verify-wikidata|validate|build-sql>\n\n' +
      '  verify-wikidata  Confirma cada obra contra Wikidata y guarda results/wikidata.json\n' +
      '  validate         Compone data/catalogo-inicial.json y lo comprueba\n' +
      '  build-sql        Genera results/importar.sql y results/deshacer.sql\n',
  );
  process.exitCode = 1;
}

await main();
