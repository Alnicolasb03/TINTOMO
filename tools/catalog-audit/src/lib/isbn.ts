export function digitsOnly(value: string): string {
  return value.replace(/[^0-9Xx]/g, '').toUpperCase();
}

export function isValidIsbn13(value: string): boolean {
  if (!/^97[89]\d{10}$/.test(value)) return false;
  const sum = [...value].reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3),
    0,
  );
  return sum % 10 === 0;
}

export function isValidIsbn10(value: string): boolean {
  if (!/^\d{9}[\dX]$/.test(value)) return false;
  const sum = [...value].reduce(
    (total, digit, index) => total + (digit === 'X' ? 10 : Number(digit)) * (10 - index),
    0,
  );
  return sum % 11 === 0;
}

/** Convierte a ISBN-13 sin guiones. Devuelve null si el valor no es un ISBN válido. */
export function toIsbn13(value: string): string | null {
  const clean = digitsOnly(value);
  if (isValidIsbn13(clean)) return clean;
  if (!isValidIsbn10(clean)) return null;
  const body = `978${clean.slice(0, 9)}`;
  const sum = [...body].reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3),
    0,
  );
  return `${body}${(10 - (sum % 10)) % 10}`;
}

/**
 * Wikidata exige guiones en P212. Sin la tabla de rangos de la Agencia Internacional
 * se generan todas las particiones plausibles para los grupos españoles 978-84 y 979-13.
 */
export function hyphenationCandidates(isbn13: string): string[] {
  const prefix = isbn13.slice(0, 3);
  const group = isbn13.slice(3, 5);
  const isSpanish = (prefix === '978' && group === '84') || (prefix === '979' && group === '13');
  if (!isSpanish) return [];
  const body = isbn13.slice(5, 12);
  const check = isbn13.slice(12);
  const candidates: string[] = [];
  for (let length = 1; length < body.length; length += 1) {
    candidates.push(`${prefix}-${group}-${body.slice(0, length)}-${body.slice(length)}-${check}`);
  }
  return candidates;
}
