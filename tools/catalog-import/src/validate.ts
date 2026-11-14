import {
  COUNTRIES,
  CREDIT_ROLES,
  DEMOGRAPHIES,
  EDITION_FORMATS,
  GENRES,
  LANGUAGES,
  PUBLICATION_KINDS,
  TRADITIONS,
  isValidIsbn10,
  isValidIsbn13,
  isbn10ToIsbn13,
} from './reference.ts';
import type { Dataset, ValidationIssue, WorkRecord } from './types.ts';

const YEAR_MIN = 1800;
const YEAR_MAX = 2200;

function has<T extends string>(list: readonly T[], value: string): boolean {
  return (list as readonly string[]).includes(value);
}

/**
 * Comprueba un registro antes de generar nada. Un error impide la importación;
 * un aviso se informa y no la detiene.
 */
export function validateWork(work: WorkRecord): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const error = (field: string, message: string): void => {
    issues.push({ workKey: work.key, field, severity: 'error', message });
  };
  const warn = (field: string, message: string): void => {
    issues.push({ workKey: work.key, field, severity: 'warning', message });
  };

  if (!/^[a-z0-9][a-z0-9-]*$/.test(work.key)) error('key', 'la clave natural debe ser minúsculas, dígitos y guiones');
  if (work.canonicalTitle.trim().length === 0) error('canonicalTitle', 'título canónico vacío');
  if (!has(LANGUAGES, work.originalLanguage)) error('originalLanguage', `idioma no sembrado: ${work.originalLanguage}`);
  if (!has(COUNTRIES, work.countryOfOrigin)) error('countryOfOrigin', `país no sembrado: ${work.countryOfOrigin}`);
  if (!has(TRADITIONS, work.tradition)) error('tradition', `tradición desconocida: ${work.tradition}`);

  if (work.demography !== null) {
    if (!has(DEMOGRAPHIES, work.demography)) error('demography', `demografía desconocida: ${work.demography}`);
    if (work.tradition !== 'manga') warn('demography', 'la demografía editorial solo se aplica al manga y afines');
  }
  for (const genre of work.genres) {
    if (!has(GENRES, genre)) error('genres', `género desconocido: ${genre}`);
  }
  if (work.genres.length === 0) warn('genres', 'sin géneros: la obra no aparecerá en los filtros por género');

  if (work.firstPublishedYear !== null) {
    if (!Number.isInteger(work.firstPublishedYear)) error('firstPublishedYear', 'el año debe ser entero');
    else if (work.firstPublishedYear < YEAR_MIN || work.firstPublishedYear > YEAR_MAX) {
      error('firstPublishedYear', `año fuera de rango: ${work.firstPublishedYear}`);
    }
    if (work.provenance['firstPublishedYear'] === undefined) {
      error('firstPublishedYear', 'hay año pero no consta de qué fuente sale');
    }
  } else {
    warn('firstPublishedYear', 'sin año verificado: se importa vacío, nunca inventado');
  }

  const primaries = work.titles.filter((title) => title.isPrimary === true);
  if (work.titles.length === 0) error('titles', 'sin títulos');
  for (const title of work.titles) {
    if (!has(LANGUAGES, title.languageCode)) error('titles', `idioma de título no sembrado: ${title.languageCode}`);
    if (title.title.trim().length === 0) error('titles', 'título vacío');
  }
  const perLanguage = new Map<string, number>();
  for (const title of primaries) {
    perLanguage.set(title.languageCode, (perLanguage.get(title.languageCode) ?? 0) + 1);
  }
  for (const [language, count] of perLanguage) {
    if (count > 1) error('titles', `${count} títulos principales en ${language}`);
  }
  if (!work.titles.some((title) => title.languageCode === 'es')) {
    warn('titles', 'sin título en español: la app mostrará el canónico');
  }
  const seen = new Set<string>();
  for (const title of work.titles) {
    const id = `${title.languageCode}|${title.title}`;
    if (seen.has(id)) error('titles', `título repetido: ${title.title} (${title.languageCode})`);
    seen.add(id);
  }

  if (work.credits.length === 0) error('credits', 'sin autoría');
  for (const credit of work.credits) {
    if (!has(CREDIT_ROLES, credit.role)) error('credits', `papel desconocido: ${credit.role}`);
    if (credit.countryCode !== undefined && !has(COUNTRIES, credit.countryCode)) {
      error('credits', `país de persona no sembrado: ${credit.countryCode}`);
    }
    if (credit.name.trim().length === 0) error('credits', 'nombre de persona vacío');
  }

  if (work.wikidata !== null && !/^Q\d+$/.test(work.wikidata)) {
    error('wikidata', `QID con formato no válido: ${work.wikidata}`);
  }
  if (work.evidence.length === 0) warn('evidence', 'sin ninguna página de procedencia registrada');

  const edition = work.spanishEdition;
  if (edition) {
    if (edition.isbn13 !== null && !isValidIsbn13(edition.isbn13)) {
      error('spanishEdition.isbn13', `ISBN-13 con dígito de control incorrecto: ${edition.isbn13}`);
    }
    if (edition.isbn10 !== undefined && edition.isbn10 !== null && !isValidIsbn10(edition.isbn10)) {
      error('spanishEdition.isbn10', `ISBN-10 con dígito de control incorrecto: ${edition.isbn10}`);
    }
    if (edition.isbn13 === null && (edition.isbn10 === undefined || edition.isbn10 === null)) {
      warn('spanishEdition.isbn13', 'edición española sin ISBN verificado');
    }
    if (edition.isbn13 === null && edition.isbn10) {
      warn(
        'spanishEdition.isbn10',
        `solo hay ISBN-10 (${edition.isbn10}). Se guarda como ISBN-10; el ISBN-13 equivalente sería ${isbn10ToIsbn13(edition.isbn10)}, pero no se añade sin confirmarlo en una fuente`,
      );
    }
    if (edition.format !== null && !has(EDITION_FORMATS, edition.format)) {
      error('spanishEdition.format', `formato desconocido: ${edition.format}`);
    }
    if (!has(PUBLICATION_KINDS, edition.publicationKind)) {
      error('spanishEdition.publicationKind', `tipo de publicación desconocido: ${edition.publicationKind}`);
    }
    if (edition.year !== null && (edition.year < YEAR_MIN || edition.year > YEAR_MAX)) {
      error('spanishEdition.year', `año fuera de rango: ${edition.year}`);
    }
    if (edition.evidence.length === 0) {
      error('spanishEdition.evidence', 'una edición española sin procedencia no se importa');
    }
    if (edition.numberLabel !== null && edition.numberSort === null) {
      error('spanishEdition.numberSort', 'una publicación numerada necesita número de orden');
    }
    if (edition.publisher.trim().length === 0) error('spanishEdition.publisher', 'editorial vacía');
  } else {
    warn('spanishEdition', 'sin edición española verificada: la obra se importa sin edición');
  }

  return issues;
}

export function validateDataset(dataset: Dataset): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const keys = new Set<string>();
  const isbns = new Map<string, string>();

  for (const work of dataset.works) {
    if (keys.has(work.key)) {
      issues.push({ workKey: work.key, field: 'key', severity: 'error', message: 'clave natural repetida' });
    }
    keys.add(work.key);

    const isbn = work.spanishEdition?.isbn13;
    if (isbn) {
      const previous = isbns.get(isbn);
      if (previous !== undefined) {
        issues.push({
          workKey: work.key,
          field: 'spanishEdition.isbn13',
          severity: 'error',
          message: `el ISBN ${isbn} ya lo usa ${previous}: serían dos ediciones iguales`,
        });
      }
      isbns.set(isbn, work.key);
    }
    issues.push(...validateWork(work));
  }
  return issues;
}

export function hasErrors(issues: readonly ValidationIssue[]): boolean {
  return issues.some((issue) => issue.severity === 'error');
}
