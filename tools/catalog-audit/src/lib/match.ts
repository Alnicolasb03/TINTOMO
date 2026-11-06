import type { Assessment, SampleReference, SourceRecord } from '../types.ts';
import { toIsbn13 } from './isbn.ts';

const TITLE_THRESHOLD = 0.6;
const SERIES_TITLE_THRESHOLD = 0.85;
const MAX_EXTRA_TITLE_TOKENS = 2;
const GENERIC_CREATORS = new Set(['varios', 'various', 'autores', 'authors', 'coordinador', 'vvaa']);
const STOP_WORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'the', 'of', 'a', 'and', 'le', 'les']);
const VOLUME_WORDS = new Set(['tomo', 'vol', 'volumen', 'volume', 'book', 'n', 'no', 'num', 'numero', 'integral']);
const PUBLISHER_NOISE = new Set([
  'editorial', 'ediciones', 'edicions', 'editores', 'editors', 'comics', 'comic', 'grupo',
  'publishing', 'sa', 'sl', 'slu', 'libros', 'books',
]);

export function normalizeText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function titleTokens(value: string): Set<string> {
  return new Set(
    normalizeText(value)
      .split(' ')
      .filter((token) => token && !STOP_WORDS.has(token) && !VOLUME_WORDS.has(token) && !/^\d+$/.test(token)),
  );
}

/**
 * Máximo entre coeficiente de Dice y contención del título corto en el largo. La contención
 * solo vale si el largo añade pocas palabras: "Black Hole" no debe casar con un artículo
 * científico que la contenga, ni "The Walking Dead" con una novela derivada.
 */
export function titleSimilarity(a: string, b: string, maxExtraTokens = MAX_EXTRA_TITLE_TOKENS): number {
  const left = titleTokens(a);
  const right = titleTokens(b);
  if (left.size === 0 || right.size === 0) {
    const same = normalizeText(a) !== '' && normalizeText(a) === normalizeText(b);
    return same ? 1 : 0;
  }
  const shared = [...left].filter((token) => right.has(token)).length;
  const dice = (2 * shared) / (left.size + right.size);
  const shorter = Math.min(left.size, right.size);
  const extra = Math.max(left.size, right.size) - shorter;
  const contained = shared === shorter && extra <= maxExtraTokens;
  return Math.max(dice, contained ? 0.95 : 0);
}

function nameTokens(names: readonly string[]): Set<string> {
  return new Set(
    names
      .flatMap((name) => normalizeText(name).split(' '))
      .filter((token) => token.length >= 3 && !STOP_WORDS.has(token) && !GENERIC_CREATORS.has(token)),
  );
}

const hasLatinLetters = (value: string) => /\p{Script=Latin}/u.test(value);

/**
 * null significa "no comparable": no hay datos, son genéricos ("Varios autores") o están
 * en otra escritura. 尾田栄一郎 y Eiichiro Oda son la misma persona, no un conflicto.
 */
export function creatorsOverlap(expected: readonly string[], actual: readonly string[]): boolean | null {
  const known = nameTokens(expected);
  const found = [...nameTokens(actual.filter(hasLatinLetters))];
  if (known.size === 0 || found.length === 0) return null;
  if (found.some((token) => known.has(token))) return true;
  // Un nombre latino junto a otro no latino suele ser el traductor: no prueba un conflicto.
  return actual.every(hasLatinLetters) ? false : null;
}

export function publisherMatches(expected: string | null, actual: string | null): boolean | null {
  if (!expected || !actual) return null;
  const clean = (value: string) =>
    new Set(normalizeText(value).split(' ').filter((token) => token && !PUBLISHER_NOISE.has(token)));
  const left = clean(expected);
  const right = clean(actual);
  return [...left].some((token) => right.has(token));
}

function bestTitleScore(reference: SampleReference, title: string, maxExtraTokens?: number): number {
  const options = [reference.workTitleEs, reference.workTitle, reference.edition.title];
  return Math.max(
    0,
    ...options.filter((option) => option !== null).map((option) => titleSimilarity(option, title, maxExtraTokens)),
  );
}

function referenceIsbn(reference: SampleReference): string | null {
  return reference.edition.isbn ? toIsbn13(reference.edition.isbn) : null;
}

/** Editorial y año solo se comparan en ediciones: los de una obra son los del original. */
function fieldChecks(reference: SampleReference, record: SourceRecord) {
  const isEdition = record.kind === 'edition';
  return {
    creatorsMatch: creatorsOverlap(reference.creators, record.creators),
    publisherMatch: isEdition ? publisherMatches(reference.edition.publisher, record.publisher) : null,
    yearMatch:
      isEdition && reference.edition.year !== null && record.year !== null
        ? reference.edition.year === record.year
        : null,
  };
}

export interface AssessedMatch {
  assessment: Assessment;
  record: SourceRecord | null;
}

/**
 * Compara lo devuelto por una fuente con la referencia. Una coincidencia de ISBN exige
 * un título compatible; una coincidencia por título exige autoría, o editorial si la
 * fuente solo describe series sin créditos.
 */
export function assess(
  reference: SampleReference,
  isbnRecords: readonly SourceRecord[],
  titleRecords: readonly SourceRecord[],
): AssessedMatch {
  const conflicts: string[] = [];
  let falsePositives = 0;
  const isbn = referenceIsbn(reference);

  const compatible = isbnRecords.filter((record) => {
    if (record.title.trim() === '') {
      conflicts.push('Registro del ISBN sin título');
      return false;
    }
    // El ISBN exacto ya es prueba fuerte: aquí se admiten subtítulos largos.
    const accepted = bestTitleScore(reference, record.title, Infinity) >= TITLE_THRESHOLD;
    if (!accepted) {
      falsePositives += 1;
      conflicts.push(`ISBN asociado a otro título: "${record.title}"`);
    }
    return accepted;
  });

  const duplicates = Math.max(0, new Set(compatible.map((record) => record.externalId)).size - 1);
  const exact = compatible[0];
  if (exact) {
    const checks = fieldChecks(reference, exact);
    if (checks.creatorsMatch === false) conflicts.push('Autoría distinta en el registro del ISBN');
    if (checks.publisherMatch === false) conflicts.push(`Editorial distinta: ${exact.publisher}`);
    if (checks.yearMatch === false) conflicts.push(`Año distinto: ${exact.year}`);
    return {
      record: exact,
      assessment: {
        workFound: true,
        exactEdition: true,
        matchedBy: 'isbn',
        ...checks,
        falsePositives,
        duplicates,
        conflicts,
      },
    };
  }

  const similar = titleRecords.filter((record) => bestTitleScore(reference, record.title) >= TITLE_THRESHOLD);
  const accepted = similar.find((record) => {
    const creators = creatorsOverlap(reference.creators, record.creators);
    if (creators !== null) return creators;
    return (
      bestTitleScore(reference, record.title) >= SERIES_TITLE_THRESHOLD &&
      publisherMatches(reference.edition.publisher, record.publisher) === true
    );
  });
  falsePositives += similar.filter(
    (record) => creatorsOverlap(reference.creators, record.creators) === false,
  ).length;

  if (!accepted) {
    return {
      record: null,
      assessment: {
        workFound: false,
        exactEdition: titleRecords.every((record) => record.kind === 'series') && titleRecords.length > 0 ? null : false,
        matchedBy: null,
        creatorsMatch: null,
        publisherMatch: null,
        yearMatch: null,
        falsePositives,
        duplicates: 0,
        conflicts,
      },
    };
  }

  const carriesIsbn = isbn !== null && accepted.isbns.some((value) => toIsbn13(value) === isbn);
  return {
    record: accepted,
    assessment: {
      workFound: true,
      exactEdition: accepted.kind === 'series' ? null : carriesIsbn,
      matchedBy: 'title',
      ...fieldChecks(reference, accepted),
      falsePositives,
      duplicates: 0,
      conflicts,
    },
  };
}
