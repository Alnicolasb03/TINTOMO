import { mkdir, readFile, writeFile } from 'node:fs/promises';

import { auditConnector } from './audit.ts';
import { paths, userAgent } from './config.ts';
import { HttpClient, percentile } from './lib/http.ts';
import { bySegment, combined, coverage, toCsv } from './metrics.ts';
import { DilveConnector } from './providers/dilve.ts';
import { GcdConnector, GCD_MAX_REQUESTS } from './providers/gcd.ts';
import { GoogleBooksConnector } from './providers/googlebooks.ts';
import { MetronConnector } from './providers/metron.ts';
import { OpenLibraryConnector } from './providers/openlibrary.ts';
import { WikidataConnector } from './providers/wikidata.ts';
import { buildReview, fetchOpenLibraryWorks } from './review.ts';
import { validateSample } from './sample.ts';
import type { Connector, ProviderOutcome, SampleReference } from './types.ts';

const agent = userAgent();

interface Source {
  connector: Connector;
  http: HttpClient | null;
}

function buildSources(): Record<string, Source> {
  const openLibrary = new HttpClient({ minIntervalMs: 1_100, userAgent: agent, maxRequests: 150 });
  const wikidata = new HttpClient({
    minIntervalMs: 6_000,
    userAgent: agent,
    maxRequests: 330,
    slowResponse: { thresholdMs: 1_000, penaltyMs: 5_000 },
  });
  const gcd = new HttpClient({
    minIntervalMs: 3_000,
    userAgent: agent,
    maxRetries: 0,
    maxRequests: GCD_MAX_REQUESTS,
  });
  const metron = new HttpClient({ minIntervalMs: 3_500, userAgent: agent, maxRequests: 150 });
  const google = new HttpClient({ minIntervalMs: 1_100, userAgent: agent, maxRequests: 200 });
  return {
    openlibrary: { connector: new OpenLibraryConnector(openLibrary), http: openLibrary },
    wikidata: { connector: new WikidataConnector(wikidata), http: wikidata },
    gcd: { connector: new GcdConnector(gcd), http: gcd },
    metron: { connector: new MetronConnector(metron), http: metron },
    googlebooks: { connector: new GoogleBooksConnector(google), http: google },
    dilve: { connector: new DilveConnector(), http: null },
  };
}

async function loadSample(): Promise<SampleReference[]> {
  return JSON.parse(await readFile(paths.sample, 'utf8')) as SampleReference[];
}

function option(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

async function validate(): Promise<void> {
  const report = validateSample(await loadSample());
  console.log(JSON.stringify(report, null, 2));
  if (report.issues.length > 0) process.exitCode = 1;
}

async function readPrevious(): Promise<{ outcomes: ProviderOutcome[]; providers: Record<string, unknown> }> {
  try {
    const outcomes = JSON.parse(await readFile(new URL('results.json', paths.results), 'utf8')) as ProviderOutcome[];
    const metrics = JSON.parse(await readFile(new URL('metrics.json', paths.results), 'utf8')) as {
      providers: Record<string, unknown>;
    };
    return { outcomes, providers: metrics.providers };
  } catch {
    return { outcomes: [], providers: {} };
  }
}

async function run(): Promise<void> {
  const sample = await loadSample();
  const { issues } = validateSample(sample);
  if (issues.length > 0) {
    console.error('La muestra tiene problemas; ejecuta `npm run validate`.');
    process.exitCode = 1;
    return;
  }

  const sources = buildSources();
  const requested = (option('providers') ?? Object.keys(sources).join(',')).split(',');
  const limit = Number(option('limit') ?? sample.length);
  const references = sample.filter((item) => item.verification === 'verificada').slice(0, limit);
  const startedAt = new Date().toISOString();

  const perProvider = await Promise.all(
    requested.map(async (name) => {
      const source = sources[name];
      if (!source) throw new Error(`Fuente desconocida: ${name}`);
      const outcomes = await auditConnector(source.connector, references, console.log);
      return { name, outcomes, http: source.http };
    }),
  );

  // Volver a medir una fuente conserva lo medido para las demás.
  const previous = await readPrevious();
  const outcomes: ProviderOutcome[] = [
    ...previous.outcomes.filter((item) => !requested.includes(item.provider)),
    ...perProvider.flatMap((item) => item.outcomes),
  ];
  const measured = Object.fromEntries(
    perProvider.map(({ name, outcomes: items, http }) => [
      name,
      {
        ...coverage(items),
        bySegment: bySegment(items),
        requests: http?.stats.requests ?? 0,
        retries: http?.stats.retries ?? 0,
        httpErrors: http?.stats.errors ?? 0,
        latencyP50Ms: http ? percentile(http.stats.latenciesMs, 0.5) : null,
        latencyP95Ms: http ? percentile(http.stats.latenciesMs, 0.95) : null,
        measuredAt: startedAt,
      },
    ]),
  );
  const providers = { ...previous.providers, ...measured };

  const metrics = {
    startedAt,
    finishedAt: new Date().toISOString(),
    sampleSize: references.length,
    userAgent: agent.replace(process.env.CATALOG_AUDIT_CONTACT ?? '\0', '[contacto]'),
    providers,
    combined: combined(outcomes),
  };

  await mkdir(paths.results, { recursive: true });
  await writeFile(new URL('results.json', paths.results), JSON.stringify(outcomes, null, 2) + '\n');
  await writeFile(new URL('results.csv', paths.results), toCsv(outcomes));
  await writeFile(new URL('metrics.json', paths.results), JSON.stringify(metrics, null, 2) + '\n');
  console.log(JSON.stringify({ providers: Object.keys(providers), combined: metrics.combined }, null, 2));
}

async function report(): Promise<void> {
  console.log(await readFile(new URL('metrics.json', paths.results), 'utf8'));
}

/** Sin red salvo con --fetch-openlibrary-works, que gasta unas 3 peticiones. */
async function review(): Promise<void> {
  const sample = await loadSample();
  const { outcomes } = await readPrevious();
  const target = new URL('openlibrary-works.json', paths.results);
  if (process.argv.includes('--fetch-openlibrary-works')) {
    const http = new HttpClient({ minIntervalMs: 1_100, userAgent: agent, maxRequests: 10 });
    await writeFile(target, JSON.stringify(await fetchOpenLibraryWorks(http, sample, outcomes), null, 2) + '\n');
  }
  const openLibraryWorks = await readFile(target, 'utf8').then(
    (text) => JSON.parse(text) as unknown,
    () => null,
  );
  const result = { ...buildReview(sample, outcomes), openLibraryWorks };
  await writeFile(new URL('review.json', paths.results), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ sample: result.sample, combined: result.combined, integrityIssues: result.integrityIssues }, null, 2));
  if (result.integrityIssues.length > 0) process.exitCode = 1;
}

const commands: Record<string, () => Promise<void>> = { validate, run, report, review };
const command = commands[process.argv[2] ?? ''];

if (command) {
  await command();
} else {
  console.error('Uso: tsx src/cli.ts <validate|run|report|review> [--providers=a,b] [--limit=n]');
  process.exitCode = 1;
}
