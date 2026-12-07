/**
 * Lectura del árbol de accesibilidad que vuelca `uiautomator dump`.
 *
 * Lo que un lector de pantalla anuncia sale de aquí: `text` y `content-desc`. Comprobar el
 * árbol no sustituye a escuchar TalkBack, pero sí responde sin oído a tres preguntas que
 * antes se contestaban mirando capturas: si algo pulsable se quedó sin nombre, si cae fuera
 * de la pantalla, y si es más pequeño que el objetivo táctil mínimo.
 *
 * Este archivo no habla con el emulador: recibe texto y devuelve datos. Por eso se puede
 * probar sin ningún dispositivo.
 */

export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Node {
  className: string;
  text: string;
  description: string;
  clickable: boolean;
  enabled: boolean;
  scrollable: boolean;
  focusable: boolean;
  /** Si cuelga de un grupo con nombre que ya se anuncia entero: entonces no para por su cuenta. */
  insideFocusable: boolean;
  bounds: Bounds;
}

export interface Screen {
  width: number;
  height: number;
}

const TAG = /<node\b([^>]*?)(\/)?>|<\/node>/g;
const ATTR = /([\w-]+)="([^"]*)"/g;
const BOUNDS = /\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/;

function unescapeXml(value: string): string {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

function parseBounds(value: string): Bounds | null {
  const found = BOUNDS.exec(value);
  if (!found) return null;
  const [, left, top, right, bottom] = found;
  return { left: Number(left), top: Number(top), right: Number(right), bottom: Number(bottom) };
}

/**
 * Todos los nodos del volcado, en el orden en que aparecen y sabiendo de quién cuelgan.
 *
 * El anidamiento importa: un número dentro de un grupo que ya se anuncia entero no es una
 * parada del lector de pantalla, sino parte de lo que el grupo dice.
 */
export function parseTree(xml: string): Node[] {
  const nodes: Node[] = [];
  const open: boolean[] = [];

  for (const [whole, attributes, selfClosing] of xml.matchAll(TAG)) {
    if (whole === '</node>') {
      open.pop();
      continue;
    }
    if (attributes === undefined) continue;
    const found = new Map<string, string>();
    for (const [, name, value] of attributes.matchAll(ATTR)) {
      if (name !== undefined && value !== undefined) found.set(name, unescapeXml(value));
    }
    const focusable = found.get('focusable') === 'true';
    const named = ((found.get('content-desc') ?? '') + (found.get('text') ?? '')).trim().length > 0;
    // Un contenedor desplazable también es «focusable», pero no anuncia nada: no agrupa.
    const announces = focusable && named;
    const bounds = parseBounds(found.get('bounds') ?? '');
    if (bounds) {
      nodes.push({
        className: found.get('class') ?? '',
        text: found.get('text') ?? '',
        description: found.get('content-desc') ?? '',
        clickable: found.get('clickable') === 'true',
        enabled: found.get('enabled') !== 'false',
        scrollable: found.get('scrollable') === 'true',
        focusable,
        insideFocusable: open.some(Boolean),
        bounds,
      });
    }
    if (selfClosing === undefined) open.push(announces);
  }
  return nodes;
}

/**
 * Las paradas de un lector de pantalla, en orden.
 *
 * Para cada una, lo que anunciaría. Lo que cuelga de un grupo ya anunciado no para.
 */
export function talkbackStops(nodes: readonly Node[]): Node[] {
  return nodes.filter(
    (node) => !node.insideFocusable && spokenName(node).length > 0 && (node.focusable || node.clickable || node.text.length > 0),
  );
}

/** Lo que se anunciaría de un nodo: su descripción si la tiene, y si no, su texto. */
export function spokenName(node: Node): string {
  return (node.description.trim().length > 0 ? node.description : node.text).trim();
}

export const pressables = (nodes: readonly Node[]): Node[] =>
  nodes.filter((node) => node.clickable && node.enabled);

/** Pulsables sin nada que anunciar: para quien no ve, un botón mudo. */
export const unnamed = (nodes: readonly Node[]): Node[] =>
  pressables(nodes).filter((node) => spokenName(node).length === 0);

/** Pulsables que se salen de la pantalla: existen, pero no se pueden alcanzar. */
export function offScreen(nodes: readonly Node[], screen: Screen): Node[] {
  return pressables(nodes).filter(
    ({ bounds }) =>
      bounds.right <= 0 ||
      bounds.bottom <= 0 ||
      bounds.left >= screen.width ||
      bounds.top >= screen.height,
  );
}

/** Los marcos que recortan: la pantalla y cada contenedor desplazable. */
export function viewports(nodes: readonly Node[], screen: Screen): Bounds[] {
  const whole: Bounds = { left: 0, top: 0, right: screen.width, bottom: screen.height };
  return [whole, ...nodes.filter((node) => node.scrollable).map((node) => node.bounds)];
}

/**
 * Un nodo que toca el borde de su marco está cortado, no es pequeño.
 *
 * Es la diferencia entre un botón diminuto, que es un fallo, y una fila que asoma por abajo
 * de una lista, que es lo normal: se desplaza y se ve entera.
 */
export function clipped(node: Node, frames: readonly Bounds[]): boolean {
  return frames.some(
    (frame) =>
      node.bounds.left <= frame.left ||
      node.bounds.top <= frame.top ||
      node.bounds.right >= frame.right ||
      node.bounds.bottom >= frame.bottom,
  );
}

/**
 * Pulsables por debajo del objetivo táctil mínimo, en píxeles ya convertidos.
 *
 * Solo cuentan los que se ven enteros: lo cortado por el borde de una lista se mide mal y
 * daría un aviso falso.
 */
export function smallTargets(nodes: readonly Node[], minimumPx: number, screen: Screen): Node[] {
  const frames = viewports(nodes, screen);
  return pressables(nodes).filter(
    (node) =>
      !clipped(node, frames) &&
      (node.bounds.right - node.bounds.left < minimumPx ||
        node.bounds.bottom - node.bounds.top < minimumPx),
  );
}

/**
 * Pulsables pequeños que además tocan un borde: puede ser un recorte o un fallo de verdad.
 *
 * `uiautomator` recorta los límites al marco, así que desde fuera no se distingue una fila
 * que asoma de un botón diminuto pegado al borde. Se listan aparte para mirarlos a mano, y
 * no se cuentan como fallo.
 */
export function smallAndClipped(nodes: readonly Node[], minimumPx: number, screen: Screen): Node[] {
  const frames = viewports(nodes, screen);
  return pressables(nodes).filter(
    (node) =>
      clipped(node, frames) &&
      (node.bounds.right - node.bounds.left < minimumPx ||
        node.bounds.bottom - node.bounds.top < minimumPx),
  );
}

/** Nombres repetidos entre pulsables: con TalkBack, dos botones iguales no se distinguen. */
export function duplicateNames(nodes: readonly Node[]): string[] {
  const seen = new Map<string, number>();
  for (const node of pressables(nodes)) {
    const name = spokenName(node);
    if (name.length === 0) continue;
    seen.set(name, (seen.get(name) ?? 0) + 1);
  }
  return [...seen].filter(([, count]) => count > 1).map(([name]) => name);
}

/** Un nodo visible que lleve este texto, para pulsarlo por su nombre y no por coordenadas. */
export function findByName(nodes: readonly Node[], name: string): Node | null {
  return nodes.find((node) => spokenName(node) === name) ?? null;
}

export const centre = ({ bounds }: Node): [number, number] => [
  Math.round((bounds.left + bounds.right) / 2),
  Math.round((bounds.top + bounds.bottom) / 2),
];
