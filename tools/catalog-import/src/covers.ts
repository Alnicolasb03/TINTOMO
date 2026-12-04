/**
 * Comprobación de disponibilidad de portadas en Open Library.
 *
 * Solo pregunta si existe una imagen para un ISBN y qué tamaño tiene. **No
 * descarga ni guarda ninguna imagen**: el cuerpo de la respuesta se descarta.
 * La decisión de derechos está en `docs/COVER_RIGHTS.md`; este módulo no la
 * toma, solo reúne la evidencia de qué ediciones tendrían portada enlazable.
 *
 * Open Library limita el acceso por ISBN a 100 peticiones por IP cada cinco
 * minutos y pide expresamente no rastrear la API de portadas, así que la
 * comprobación va en serie y con pausa.
 * https://openlibrary.org/dev/docs/api/covers (consultado 2026-12-04)
 */

export type CoverSize = 'S' | 'M' | 'L';

export type CoverAvailability =
  /** Hay una imagen real para ese ISBN. */
  | 'disponible'
  /** Open Library no tiene portada para ese ISBN. */
  | 'sin-portada'
  /** Nos han limitado el ritmo: el resultado no dice nada de la portada. */
  | 'limitado'
  /** Cualquier otra respuesta; tampoco concluye nada. */
  | 'indeterminado';

export interface CoverProbe {
  readonly key: string;
  readonly isbn13: string;
  readonly url: string;
  readonly status: number;
  readonly bytes: number;
  readonly availability: CoverAvailability;
  /** Medidas leídas de la cabecera JPEG en memoria. Null si no se pudieron leer. */
  readonly width: number | null;
  readonly height: number | null;
}

/**
 * Lee ancho y alto de la cabecera de un JPEG, sin descodificar la imagen y sin
 * escribirla en ningún sitio. `cover_assets` exige las medidas, y pedirlas a
 * Open Library por separado sería una segunda petición por portada.
 *
 * Recorre los marcadores hasta el de inicio de fotograma (SOFn), que lleva el
 * tamaño. Se salta SOF4 (0xC4), SOF8 (0xC8) y SOF12 (0xCC), que no son SOF.
 */
export function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1] as number;
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      offset += 2;
      continue;
    }
    const length = ((bytes[offset + 2] as number) << 8) | (bytes[offset + 3] as number);
    const isStartOfFrame =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isStartOfFrame) {
      const height = ((bytes[offset + 5] as number) << 8) | (bytes[offset + 6] as number);
      const width = ((bytes[offset + 7] as number) << 8) | (bytes[offset + 8] as number);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (length < 2) return null;
    offset += 2 + length;
  }
  return null;
}

export const COVERS_HOST = 'https://covers.openlibrary.org';

/**
 * URL pública de la portada de un ISBN. `default=false` hace que Open Library
 * responda 404 en lugar de devolver una imagen en blanco, que es lo que
 * permite distinguir «no hay portada» de «hay portada».
 */
export function coverUrl(isbn13: string, size: CoverSize = 'M'): string {
  return `${COVERS_HOST}/b/isbn/${isbn13}-${size}.jpg?default=false`;
}

/** Mínimo de bytes para considerar que la respuesta es una portada y no un hueco. */
export const MIN_COVER_BYTES = 1024;

export function classifyCover(status: number, bytes: number): CoverAvailability {
  if (status === 404) return 'sin-portada';
  if (status === 403 || status === 429) return 'limitado';
  if (status === 200) return bytes >= MIN_COVER_BYTES ? 'disponible' : 'indeterminado';
  return 'indeterminado';
}

export interface ProbeTarget {
  readonly key: string;
  readonly isbn13: string;
}

export interface ProbeOptions {
  readonly fetchImpl?: typeof fetch;
  /** Pausa entre peticiones, en milisegundos. */
  readonly pauseMs?: number;
  readonly size?: CoverSize;
  readonly onResult?: (probe: CoverProbe) => void;
}

const sleep = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

/** Pregunta por cada ISBN, en serie, descartando el cuerpo de la respuesta. */
export async function probeCovers(
  targets: readonly ProbeTarget[],
  options: ProbeOptions = {},
): Promise<CoverProbe[]> {
  const call = options.fetchImpl ?? fetch;
  const pauseMs = options.pauseMs ?? 1200;
  const size = options.size ?? 'M';
  const probes: CoverProbe[] = [];

  for (const [index, target] of targets.entries()) {
    const url = coverUrl(target.isbn13, size);
    let status = 0;
    let bytes = 0;
    let measured: { width: number; height: number } | null = null;
    try {
      const response = await call(url, {
        redirect: 'follow',
        headers: { 'User-Agent': 'TINTOMO-cover-availability/1.0 (comprobación de derechos, sin descarga)' },
      });
      status = response.status;
      // Se lee para medirla y se descarta sin escribir en disco.
      const buffer = new Uint8Array(await response.arrayBuffer());
      bytes = buffer.byteLength;
      measured = jpegSize(buffer);
    } catch {
      status = 0;
    }
    const probe: CoverProbe = {
      key: target.key,
      isbn13: target.isbn13,
      url,
      status,
      bytes,
      availability: classifyCover(status, bytes),
      width: measured?.width ?? null,
      height: measured?.height ?? null,
    };
    probes.push(probe);
    options.onResult?.(probe);
    if (index < targets.length - 1) await sleep(pauseMs);
  }

  return probes;
}

export interface CoverSummary {
  readonly disponibles: number;
  readonly sinPortada: number;
  readonly limitados: number;
  readonly indeterminados: number;
}

export function summarizeCovers(probes: readonly CoverProbe[]): CoverSummary {
  const count = (value: CoverAvailability): number =>
    probes.filter((probe) => probe.availability === value).length;
  return {
    disponibles: count('disponible'),
    sinPortada: count('sin-portada'),
    limitados: count('limitado'),
    indeterminados: count('indeterminado'),
  };
}

/**
 * Mínimos de calidad para que una portada se muestre.
 *
 * Open Library devuelve a veces imágenes que no sirven: miniaturas de 100 px
 * o rectángulos cuadrados con el título escrito encima, que no son la cubierta
 * de nadie. Mostrarlas sería peor que la cubierta tipográfica. La regla es
 * objetiva para que la decisión sea reproducible y no una lista a mano.
 */
export const MIN_COVER_WIDTH = 150;
export const MIN_COVER_RATIO = 1.2;
export const MAX_COVER_RATIO = 1.8;

export type CoverRejection = 'estrecha' | 'proporcion' | 'sin-medidas' | 'no-disponible';

export function coverQuality(probe: CoverProbe): CoverRejection | null {
  if (probe.availability !== 'disponible') return 'no-disponible';
  if (probe.width === null || probe.height === null) return 'sin-medidas';
  if (probe.width < MIN_COVER_WIDTH) return 'estrecha';
  const ratio = probe.height / probe.width;
  if (ratio < MIN_COVER_RATIO || ratio > MAX_COVER_RATIO) return 'proporcion';
  return null;
}
