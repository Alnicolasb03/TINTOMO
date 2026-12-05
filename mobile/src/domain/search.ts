import type { Work } from '@/domain/catalog';

/**
 * Búsqueda del catálogo.
 *
 * Es **búsqueda en el cliente** sobre las obras ya cargadas, no una consulta al
 * servidor. Con un catálogo de decenas de obras es honesto y se nota más rápido;
 * con miles habría que llevarla a PostgreSQL con `websearch_to_tsquery`. Está
 * escrito aquí, aparte de la pantalla, para poder cambiarlo sin tocar la interfaz.
 */

/**
 * Minúsculas y sin signos diacríticos: quien escribe «persepolis» busca
 * «Persépolis», y quien escribe «asterix» o «Espana» tampoco debería quedarse
 * sin resultados. Una caja de búsqueda tiene que perdonar; la ñ también se
 * pliega a n, que es lo que teclea quien va deprisa o no tiene teclado español.
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** Las palabras de la consulta, sin huecos. */
export function queryTerms(query: string): string[] {
  return normalize(query)
    .split(/\s+/)
    .filter((term) => term.length > 0);
}

/**
 * Una obra coincide si **todas** las palabras aparecen en su título o en su
 * autoría. Todas y no alguna: al escribir más palabras se espera acotar, no
 * ampliar.
 */
export function matchesQuery(work: Pick<Work, 'title' | 'creators'>, query: string): boolean {
  const terms = queryTerms(query);
  if (terms.length === 0) return true;
  const haystack = normalize([work.title, ...work.creators].join(' '));
  return terms.every((term) => haystack.includes(term));
}
