import {
  back,
  density,
  resetDensity,
  screenSize,
  setFontScale,
  tap,
  tree,
  wait,
} from './device.ts';
import { centre, findByName, spokenName, talkbackStops, type Node } from './tree.ts';

/**
 * Lo que un lector de pantalla anunciaría en cada pestaña, en orden.
 *
 * No sustituye a escuchar TalkBack con el dedo encima: no dice el tono, ni las pausas, ni si
 * el recorrido se entiende. Lo que sí deja por escrito es la secuencia exacta de nombres,
 * para leerla despacio y ver si alguno miente, repite o no dice nada.
 *
 * Uso: `npm run narrate` con el emulador abierto y la app en pantalla.
 */
const TABS = ['Inicio', 'Explorar', 'Biblioteca', 'Comunidad', 'Perfil'] as const;

const visible = (node: Node): boolean =>
  node.bounds.right > node.bounds.left && node.bounds.bottom > node.bounds.top;

async function openTab(tab: string): Promise<Node[]> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const nodes = await tree();
    const found = findByName(nodes, tab);
    if (found) {
      const [x, y] = centre(found);
      await tap(x, y);
      await wait(1500);
      return await tree();
    }
    // Puede estar recargando el paquete, o haber una ficha encima: esperar y mirar otra vez.
    await back();
    await wait(3000);
  }
  throw new Error(`No encuentro la pestaña «${tab}».`);
}

const screen = await screenSize();
const original = await density();
await setFontScale(1);
await wait(3000);

try {
  console.log(`# Lo que se anuncia · ${screen.width}×${screen.height} px · texto al 100 %\n`);
  for (const tab of TABS) {
    const nodes = await openTab(tab);
    console.log(`## ${tab}\n`);
    let order = 0;
    for (const node of talkbackStops(nodes).filter(visible)) {
      order += 1;
      const role = node.clickable ? 'pulsable' : 'texto';
      console.log(`${String(order).padStart(2, '0')}. [${role}] ${spokenName(node)}`);
    }
    console.log('');
  }
} finally {
  await resetDensity();
  await setFontScale(1);
}
