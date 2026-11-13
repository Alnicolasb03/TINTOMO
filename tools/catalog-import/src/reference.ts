/** Valores de referencia que ya existen en las migraciones. Si cambian allí, cambian aquí. */

export const LANGUAGES = [
  'es',
  'ca',
  'eu',
  'gl',
  'en',
  'fr',
  'it',
  'de',
  'pt',
  'ja',
  'ko',
  'zh-Hans',
  'zh-Hant',
] as const;

export const COUNTRIES = [
  'ES',
  'US',
  'CA',
  'GB',
  'FR',
  'BE',
  'IT',
  'DE',
  'PT',
  'AR',
  'MX',
  'JP',
  'KR',
  'CN',
  'TW',
  'HK',
] as const;

export const EDITION_FORMATS = ['hardcover', 'paperback', 'paperback_flaps', 'staple', 'digital'] as const;

export const PUBLICATION_KINDS = [
  'issue',
  'volume',
  'album',
  'one_shot',
  'graphic_novel',
  'integral',
  'omnibus',
  'anthology',
  'digital_episode',
] as const;

export const CREDIT_ROLES = [
  'creator',
  'writer',
  'artist',
  'penciller',
  'inker',
  'colorist',
  'letterer',
  'cover_artist',
  'original_story',
  'translator',
  'editor',
] as const;

export const TRADITIONS = [
  'comic_us',
  'bande_dessinee',
  'comic_spanish',
  'fumetto',
  'comic_british',
  'comic_latin_american',
  'comic_other',
  'manga',
  'manhwa',
  'manhua',
] as const;

export const DEMOGRAPHIES = ['shonen', 'seinen', 'shojo', 'josei', 'kodomo'] as const;

export const GENRES = [
  'accion',
  'aventura',
  'comedia',
  'drama',
  'fantasia',
  'isekai',
  'ciencia_ficcion',
  'mecha',
  'terror',
  'misterio',
  'policiaco',
  'romance',
  'slice_of_life',
  'deportes',
  'superheroes',
  'historico',
  'belico',
] as const;

/** Traduce la descripción libre de formato de CAT-01 a un identificador del esquema. */
export function mapFormat(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const text = raw.toLowerCase();
  if (text.includes('grapa')) return 'staple';
  if (text.includes('digital')) return 'digital';
  if (text.includes('cartoné') || text.includes('carton') || text.includes('tapa dura')) return 'hardcover';
  if (text.includes('con solapas')) return 'paperback_flaps';
  if (text.includes('rústica') || text.includes('rustica')) return 'paperback';
  return null;
}

/** Tipo de publicación de CAT-01 al identificador del esquema. */
export function mapPublicationKind(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const map: Record<string, string> = {
    tomo: 'volume',
    numero: 'issue',
    integral: 'integral',
    recopilatorio: 'omnibus',
    novela_grafica: 'graphic_novel',
    album: 'album',
    reedicion: 'album',
    one_shot: 'one_shot',
    antologia: 'anthology',
  };
  return map[raw] ?? null;
}

/** ISBN-13: dígitos y dígito de control. No acepta nada que no lo cumpla. */
export function isValidIsbn13(value: string): boolean {
  const digits = value.replace(/[^0-9]/g, '');
  if (digits.length !== 13) return false;
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    const digit = Number(digits[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const check = (10 - (sum % 10)) % 10;
  return check === Number(digits[12]);
}

/** Primer número de una etiqueta («Nº 001» → 1). Null si no hay ninguno. */
export function numberSortFrom(label: string | null): number | null {
  if (!label) return null;
  const match = label.match(/\d+(?:[.,]\d+)?/);
  if (!match) return null;
  return Number(match[0].replace(',', '.'));
}
