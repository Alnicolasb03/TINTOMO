import { createHash } from 'node:crypto';

/**
 * UUID v5 determinista. La misma clave natural produce siempre el mismo
 * identificador, así que repetir la importación no crea duplicados y el
 * deshacer sabe exactamente qué filas tocar.
 */
export function uuidV5(namespace: string, name: string): string {
  const ns = parseUuid(namespace);
  const hash = createHash('sha1').update(ns).update(Buffer.from(name, 'utf8')).digest();
  const bytes = Buffer.from(hash.subarray(0, 16));
  bytes[6] = ((bytes[6] as number) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] as number) & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function parseUuid(value: string): Buffer {
  const hex = value.replace(/-/g, '');
  if (!/^[0-9a-fA-F]{32}$/.test(hex)) throw new Error(`UUID no válido: ${value}`);
  return Buffer.from(hex, 'hex');
}

/**
 * Espacio de nombres propio del importador del catálogo de TINTOMO.
 * Es una constante del proyecto: cambiarla rompería la idempotencia.
 */
export const TINTOMO_NAMESPACE = '7f1d2c40-0000-4000-8000-74696e746f6d';

export type EntityKind = 'work' | 'person' | 'publisher' | 'series' | 'publication' | 'edition';

/** Identificador estable de una entidad a partir de su clave natural. */
export function entityId(kind: EntityKind, naturalKey: string): string {
  return uuidV5(TINTOMO_NAMESPACE, `${kind}:${naturalKey}`);
}

/** Clave natural de una persona: su nombre normalizado. Evita duplicar «Osamu Tezuka». */
export function personKey(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Clave natural de una editorial. */
export function publisherKey(name: string): string {
  return personKey(name);
}
