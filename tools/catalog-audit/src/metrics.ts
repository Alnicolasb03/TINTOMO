import { SEGMENTS, type ProviderOutcome, type Segment } from './types.ts';

export interface Rate {
  hits: number;
  total: number;
  percent: number | null;
}

export interface CoverageMetrics {
  evaluated: number;
  skipped: number;
  errors: number;
  work: Rate;
  exactEdition: Rate;
  creatorsCorrect: Rate;
  publisherCorrect: Rate;
  yearCorrect: Rate;
  falsePositives: number;
  duplicates: number;
  conflicts: number;
}

function rate(hits: number, total: number): Rate {
  return { hits, total, percent: total === 0 ? null : Math.round((hits / total) * 1000) / 10 };
}

function booleanRate(values: readonly (boolean | null | undefined)[]): Rate {
  const known = values.filter((value) => value === true || value === false);
  return rate(known.filter(Boolean).length, known.length);
}

export function coverage(outcomes: readonly ProviderOutcome[]): CoverageMetrics {
  const evaluated = outcomes.filter((item) => item.status === 'evaluated' && item.assessment);
  const assessments = evaluated.flatMap((item) => (item.assessment ? [item.assessment] : []));
  return {
    evaluated: evaluated.length,
    skipped: outcomes.filter((item) => item.status === 'skipped').length,
    errors: outcomes.filter((item) => item.status === 'error').length,
    work: rate(assessments.filter((item) => item.workFound).length, assessments.length),
    exactEdition: booleanRate(assessments.map((item) => item.exactEdition)),
    creatorsCorrect: booleanRate(assessments.map((item) => item.creatorsMatch)),
    publisherCorrect: booleanRate(assessments.map((item) => item.publisherMatch)),
    yearCorrect: booleanRate(assessments.map((item) => item.yearMatch)),
    falsePositives: assessments.reduce((total, item) => total + item.falsePositives, 0),
    duplicates: assessments.reduce((total, item) => total + item.duplicates, 0),
    conflicts: assessments.reduce((total, item) => total + item.conflicts.length, 0),
  };
}

export function bySegment(outcomes: readonly ProviderOutcome[]): Record<Segment, CoverageMetrics> {
  return Object.fromEntries(
    SEGMENTS.map((segment) => [segment, coverage(outcomes.filter((item) => item.segment === segment))]),
  ) as Record<Segment, CoverageMetrics>;
}

/**
 * Cobertura combinada: una referencia cuenta si alguna fuente evaluada la encontró.
 * Denominador: referencias evaluadas por al menos una fuente.
 */
export function combined(outcomes: readonly ProviderOutcome[]) {
  const byReference = new Map<string, ProviderOutcome[]>();
  for (const item of outcomes.filter((entry) => entry.status === 'evaluated')) {
    byReference.set(item.referenceId, [...(byReference.get(item.referenceId) ?? []), item]);
  }
  const groups = [...byReference.values()];
  return {
    references: groups.length,
    work: rate(groups.filter((group) => group.some((item) => item.assessment?.workFound)).length, groups.length),
    exactEdition: rate(
      groups.filter((group) => group.some((item) => item.assessment?.exactEdition === true)).length,
      groups.length,
    ),
  };
}

const CSV_COLUMNS = [
  'referenceId', 'segment', 'provider', 'status', 'workFound', 'exactEdition', 'matchedBy',
  'creatorsMatch', 'publisherMatch', 'yearMatch', 'falsePositives', 'duplicates', 'candidateCount',
  'recordTitle', 'recordUrl', 'conflicts', 'note', 'fetchedAt',
] as const;

export function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(outcomes: readonly ProviderOutcome[]): string {
  const rows = outcomes.map((item) => {
    const a = item.assessment;
    return [
      item.referenceId, item.segment, item.provider, item.status, a?.workFound, a?.exactEdition,
      a?.matchedBy, a?.creatorsMatch, a?.publisherMatch, a?.yearMatch, a?.falsePositives,
      a?.duplicates, item.candidateCount, item.record?.title, item.record?.url,
      a?.conflicts.join(' | '), item.note, item.fetchedAt,
    ]
      .map(csvCell)
      .join(',');
  });
  return [CSV_COLUMNS.join(','), ...rows].join('\n') + '\n';
}
