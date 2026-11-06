import { toIsbn13 } from './lib/isbn.ts';
import { SEGMENTS, type SampleReference, type Segment } from './types.ts';

const BANNED_EVIDENCE = [
  'openlibrary.org', 'wikidata.org', 'wikipedia.org', 'books.google', 'comics.org',
  'metron.cloud', 'comicvine',
];

export interface SampleIssue {
  id: string;
  problem: string;
}

export interface SampleReport {
  total: number;
  verified: number;
  partial: number;
  bySegment: Record<Segment, { verified: number; partial: number }>;
  issues: SampleIssue[];
}

/** Comprueba la muestra sin red: forma, dígitos de control, duplicados y evidencia independiente. */
export function validateSample(references: readonly SampleReference[]): SampleReport {
  const issues: SampleIssue[] = [];
  const seenIds = new Set<string>();
  const seenIsbns = new Map<string, string>();

  for (const reference of references) {
    const report = (problem: string) => issues.push({ id: reference.id, problem });

    if (seenIds.has(reference.id)) report('Identificador repetido');
    seenIds.add(reference.id);
    if (!SEGMENTS.includes(reference.segment)) report(`Segmento desconocido: ${reference.segment}`);
    if (!reference.workTitleEs && !reference.workTitle) report('Sin título de obra');
    if (reference.evidence.length === 0) report('Sin evidencia');

    for (const evidence of reference.evidence) {
      if (BANNED_EVIDENCE.some((host) => evidence.url.includes(host))) {
        report(`Evidencia circular: ${evidence.url}`);
      }
    }

    const { isbn } = reference.edition;
    if (isbn) {
      const normalized = toIsbn13(isbn);
      if (!normalized) {
        report(`ISBN con dígito de control inválido: ${isbn}`);
      } else {
        const previous = seenIsbns.get(normalized);
        if (previous) report(`ISBN repetido con ${previous}`);
        seenIsbns.set(normalized, reference.id);
      }
    } else if (reference.verification === 'verificada') {
      report('Marcada como verificada sin ISBN');
    }
  }

  const bySegment = Object.fromEntries(
    SEGMENTS.map((segment) => {
      const items = references.filter((reference) => reference.segment === segment);
      const verified = items.filter((reference) => reference.verification === 'verificada').length;
      return [segment, { verified, partial: items.length - verified }];
    }),
  ) as Record<Segment, { verified: number; partial: number }>;

  const verified = references.filter((reference) => reference.verification === 'verificada').length;
  return { total: references.length, verified, partial: references.length - verified, bySegment, issues };
}
