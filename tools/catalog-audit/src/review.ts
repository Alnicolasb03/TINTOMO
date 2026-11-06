import type { HttpClient } from './lib/http.ts';
import { toIsbn13 } from './lib/isbn.ts';
import { SEGMENTS, type ProviderOutcome, type SampleReference } from './types.ts';

/** Títulos de la muestra que nombran la misma obra (agrupación manual, revisable). */
const WORK_ALIASES: Readonly<Record<string, string>> = {
  'saga vol. 9': 'saga',
  'saga # 1-18': 'saga',
  'batman vol 1 404-407 / batman year one: deluxe': 'batman: year one',
};

/** Clave de obra: varias referencias de la muestra pueden ser ediciones de la misma obra. */
export function workKey(reference: SampleReference): string {
  const title = (reference.workTitle ?? reference.workTitleEs ?? reference.edition.title ?? reference.id).toLowerCase();
  return WORK_ALIASES[title] ?? title;
}

function count(hits: number, total: number) {
  return { hits, total, percent: total === 0 ? null : Math.round((hits / total) * 1000) / 10 };
}

function providerReview(outcomes: readonly ProviderOutcome[], byId: ReadonlyMap<string, SampleReference>) {
  const evaluated = outcomes.filter((item) => item.status === 'evaluated' && item.assessment);
  const found = evaluated.filter((item) => item.assessment?.workFound);
  const exact = evaluated.filter((item) => item.assessment?.exactEdition === true);
  const keyOf = (item: ProviderOutcome) => workKey(byId.get(item.referenceId) as SampleReference);

  const refsByRecord = new Map<string, string[]>();
  const recordsByWork = new Map<string, Set<string>>();
  for (const item of found) {
    const id = item.record?.externalId;
    if (!id) continue;
    refsByRecord.set(id, [...(refsByRecord.get(id) ?? []), item.referenceId]);
    recordsByWork.set(keyOf(item), (recordsByWork.get(keyOf(item)) ?? new Set<string>()).add(id));
  }
  const sum = (items: readonly ProviderOutcome[], pick: (item: ProviderOutcome) => number) =>
    items.reduce((total, item) => total + pick(item), 0);
  const rejected = (item: ProviderOutcome) => item.assessment?.falsePositives ?? 0;
  const conflicts = (item: ProviderOutcome) => item.assessment?.conflicts.length ?? 0;

  return {
    outcomes: outcomes.length,
    evaluated: evaluated.length,
    skipped: outcomes.filter((item) => item.status === 'skipped').length,
    errors: outcomes.filter((item) => item.status === 'error').length,
    referencesWithWork: count(found.length, evaluated.length),
    distinctWorks: count(new Set(found.map(keyOf)).size, new Set(evaluated.map(keyOf)).size),
    exactEditions: count(exact.length, evaluated.length),
    notEvaluableEditions: evaluated.filter((item) => item.assessment?.exactEdition === null).length,
    foundByIsbn: found.filter((item) => item.assessment?.matchedBy === 'isbn').length,
    foundByTitle: found.filter((item) => item.assessment?.matchedBy === 'title').length,
    distinctRecords: refsByRecord.size,
    recordsSharedByReferences: Object.fromEntries([...refsByRecord].filter(([, refs]) => refs.length > 1)),
    worksSplitAcrossRecords: Object.fromEntries(
      [...recordsByWork].filter(([, records]) => records.size > 1).map(([key, records]) => [key, [...records]]),
    ),
    rejectedCandidates: sum(evaluated, rejected),
    conflicts: sum(evaluated, conflicts),
    referencesWithConflicts: evaluated.filter((item) => conflicts(item) > 0).length,
    bySegment: Object.fromEntries(
      SEGMENTS.map((segment) => {
        const items = evaluated.filter((item) => item.segment === segment);
        return [
          segment,
          {
            work: count(items.filter((item) => item.assessment?.workFound).length, items.length),
            exactEdition: count(items.filter((item) => item.assessment?.exactEdition === true).length, items.length),
            rejectedCandidates: sum(items, rejected),
            conflicts: sum(items, conflicts),
          },
        ];
      }),
    ),
  };
}

/** Comprobaciones independientes del código de métricas. Una lista vacía significa coherencia. */
export function integrityIssues(
  sample: readonly SampleReference[],
  outcomes: readonly ProviderOutcome[],
): string[] {
  const byId = new Map(sample.map((reference) => [reference.id, reference]));
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const item of outcomes) {
    const reference = byId.get(item.referenceId);
    const tag = `${item.provider} ${item.referenceId}`;
    if (!reference) {
      issues.push(`${tag}: referencia desconocida`);
      continue;
    }
    if (reference.verification !== 'verificada') issues.push(`${tag}: referencia no verificada`);
    if (seen.has(tag)) issues.push(`${tag}: resultado repetido`);
    seen.add(tag);
    if (item.assessment?.exactEdition !== true) continue;
    const expected = reference.edition.isbn ? toIsbn13(reference.edition.isbn) : null;
    const carried = (item.record?.isbns ?? []).map((value) => toIsbn13(value));
    // Algunos registros de edición no exponen identificadores: valen si se pidieron por ese ISBN.
    const viaIsbnLookup = item.assessment.matchedBy === 'isbn' && carried.length === 0;
    if (!expected || !(carried.includes(expected) || viaIsbnLookup)) {
      issues.push(`${tag}: edición exacta sin el ISBN esperado`);
    }
  }
  return issues;
}

/** Revisión reproducible. Separa referencias de la muestra, obras distintas y ediciones. */
export function buildReview(sample: readonly SampleReference[], outcomes: readonly ProviderOutcome[]) {
  const byId = new Map(sample.map((reference) => [reference.id, reference]));
  const verified = sample.filter((reference) => reference.verification === 'verificada');
  const groups = new Map<string, ProviderOutcome[]>();
  for (const item of outcomes.filter((entry) => entry.status === 'evaluated' && entry.assessment)) {
    groups.set(item.referenceId, [...(groups.get(item.referenceId) ?? []), item]);
  }
  const idsWhere = (test: (item: ProviderOutcome) => boolean) =>
    [...groups].filter(([, items]) => items.some(test)).map(([id]) => id);
  const withWork = idsWhere((item) => item.assessment?.workFound === true);
  const withEdition = idsWhere((item) => item.assessment?.exactEdition === true);
  const worksOf = (ids: readonly string[]) => new Set(ids.map((id) => workKey(byId.get(id) as SampleReference)));

  return {
    sample: {
      references: sample.length,
      verified: verified.length,
      partial: sample.length - verified.length,
      distinctIsbnsVerified: new Set(verified.map((reference) => reference.edition.isbn)).size,
      distinctWorksVerified: new Set(verified.map(workKey)).size,
    },
    providers: Object.fromEntries(
      [...new Set(outcomes.map((item) => item.provider))].map((name) => [
        name,
        providerReview(outcomes.filter((item) => item.provider === name), byId),
      ]),
    ),
    combined: {
      referencesWithWork: count(withWork.length, groups.size),
      distinctWorks: count(worksOf(withWork).size, worksOf([...groups.keys()]).size),
      exactEditions: count(withEdition.length, groups.size),
      referencesWithoutWork: [...groups.keys()].filter((id) => !withWork.includes(id)),
      workWithoutEdition: withWork.filter((id) => !withEdition.includes(id)),
    },
    integrityIssues: integrityIssues(sample, outcomes),
  };
}

interface DetailsEntry {
  details?: { works?: { key: string }[] };
}

/**
 * La API por ISBN devuelve una edición por ISBN, así que no revela duplicados. Esta consulta
 * obtiene la obra de cada edición para ver si una misma obra está repartida en varias.
 */
export async function fetchOpenLibraryWorks(
  http: HttpClient,
  sample: readonly SampleReference[],
  outcomes: readonly ProviderOutcome[],
) {
  const byId = new Map(sample.map((reference) => [reference.id, reference]));
  const mine = outcomes.filter((item) => item.provider === 'openlibrary');
  const editions = mine.filter((item) => item.assessment?.matchedBy === 'isbn');
  const isbnOf = (item: ProviderOutcome) => toIsbn13(byId.get(item.referenceId)?.edition.isbn ?? '');
  const workByReference = new Map<string, string | null>();

  for (let start = 0; start < editions.length; start += 20) {
    const chunk = editions.slice(start, start + 20);
    const bibkeys = chunk.map((item) => `ISBN:${isbnOf(item)}`).join(',');
    const url = `https://openlibrary.org/api/books?bibkeys=${encodeURIComponent(bibkeys)}&format=json&jscmd=details`;
    const data = await http.getJson<Record<string, DetailsEntry>>(url);
    for (const item of chunk) {
      workByReference.set(item.referenceId, data?.[`ISBN:${isbnOf(item)}`]?.details?.works?.[0]?.key ?? null);
    }
  }
  for (const item of mine.filter((entry) => entry.assessment?.matchedBy === 'title')) {
    workByReference.set(item.referenceId, item.record?.externalId ?? null);
  }

  const keysByWork = new Map<string, Set<string>>();
  for (const [id, key] of workByReference) {
    if (!key) continue;
    const work = workKey(byId.get(id) as SampleReference);
    keysByWork.set(work, (keysByWork.get(work) ?? new Set<string>()).add(key));
  }
  return {
    fetchedAt: new Date().toISOString(),
    references: workByReference.size,
    referencesWithoutWorkKey: [...workByReference].filter(([, key]) => !key).map(([id]) => id),
    distinctWorkKeys: new Set([...workByReference.values()].filter(Boolean)).size,
    sampleWorksFound: keysByWork.size,
    sampleWorksSplit: Object.fromEntries(
      [...keysByWork].filter(([, keys]) => keys.size > 1).map(([work, keys]) => [work, [...keys]]),
    ),
    workByReference: Object.fromEntries(workByReference),
  };
}
