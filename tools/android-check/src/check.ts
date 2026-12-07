import { mkdir } from 'node:fs/promises';

import {
  back,
  densityFor,
  density,
  screenSize,
  screenshot,
  setDensity,
  setFontScale,
  tap,
  tree,
  wait,
  widthDp,
} from './device.ts';
import {
  centre,
  duplicateNames,
  findByName,
  offScreen,
  pressables,
  smallAndClipped,
  smallTargets,
  spokenName,
  type Node,
} from './tree.ts';

/**
 * Las cinco pestañas en los seis tamaños, leídas del árbol de accesibilidad.
 *
 * Uso: `npm run check` con el emulador abierto y la app en pantalla. Al terminar deja la
 * densidad y el tamaño de letra como estaban.
 */
const TABS = ['Inicio', 'Explorar', 'Biblioteca', 'Comunidad', 'Perfil'] as const;
const WIDTHS_DP = [360, 411] as const;
const FONT_SCALES = [1, 1.3, 2] as const;
const TOUCH_TARGET_DP = 44;

interface Problem {
  size: string;
  tab: string;
  rule: string;
  detail: string;
}

function inspect(nodes: Node[], size: string, tab: string, screen: { width: number; height: number }, minimumPx: number): Problem[] {
  const problems: Problem[] = [];
  const name = (node: Node) => `${node.className} ${JSON.stringify(spokenName(node))} ${JSON.stringify(node.bounds)}`;

  for (const node of pressables(nodes).filter((candidate) => spokenName(candidate).length === 0)) {
    problems.push({ size, tab, rule: 'sin nombre', detail: name(node) });
  }
  for (const node of offScreen(nodes, screen)) {
    problems.push({ size, tab, rule: 'fuera de la pantalla', detail: name(node) });
  }
  for (const node of smallTargets(nodes, minimumPx, screen)) {
    problems.push({ size, tab, rule: 'objetivo táctil pequeño', detail: name(node) });
  }
  for (const node of smallAndClipped(nodes, minimumPx, screen)) {
    problems.push({ size, tab, rule: 'pequeño y tocando un borde', detail: name(node) });
  }
  for (const repeated of duplicateNames(nodes)) {
    problems.push({ size, tab, rule: 'nombre repetido', detail: repeated });
  }
  return problems;
}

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
    // Una ficha abierta tapa la barra: volver atrás y mirar otra vez.
    // Puede estar recargando el paquete, o haber una ficha encima: esperar y mirar otra vez.
    await back();
    await wait(3000);
  }
  throw new Error(`No encuentro la pestaña «${tab}» en el árbol de accesibilidad.`);
}

async function main(): Promise<void> {
  const screen = await screenSize();
  const original = await density();
  const shots = new URL('../capturas/', import.meta.url);
  await mkdir(shots, { recursive: true });

  const problems: Problem[] = [];
  let checks = 0;

  try {
    for (const dp of WIDTHS_DP) {
      const dpi = densityFor(screen, dp);
      await setDensity(dpi);
      // Cambiar la densidad reinicia la actividad: Expo Go tarda en volver a dibujar.
      await wait(9000);
      const minimumPx = Math.round((TOUCH_TARGET_DP * dpi) / 160);

      for (const scale of FONT_SCALES) {
        await setFontScale(scale);
        await wait(6000);
        const size = `${widthDp(screen, dpi)} dp · ${Math.round(scale * 100)} %`;

        for (const tab of TABS) {
          const nodes = await openTab(tab);
          checks += 1;
          problems.push(...inspect(nodes, size, tab, screen, minimumPx));
          await screenshot(new URL(`${dp}-${Math.round(scale * 100)}-${tab.toLowerCase()}.png`, shots).pathname.slice(1));
        }
        console.log(`${size}: ${TABS.length} pantallas leídas`);
      }
    }
  } finally {
    await setFontScale(1);
    await setDensity(original);
  }

  // Lo cortado por el borde se mide mal: se lista aparte para mirarlo, no como fallo.
  const toInspect = problems.filter((problem) => problem.rule === 'pequeño y tocando un borde');
  const failures = problems.filter((problem) => problem.rule !== 'pequeño y tocando un borde');

  console.log(`\n${checks} pantallas · ${failures.length} fallos · ${toInspect.length} por mirar a mano`);
  for (const problem of [...failures, ...toInspect]) {
    console.log(`- [${problem.size}] ${problem.tab}: ${problem.rule} · ${problem.detail}`);
  }
  if (failures.length > 0) process.exitCode = 1;
}

await main();
