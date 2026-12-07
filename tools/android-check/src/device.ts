import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import { parseTree, type Node, type Screen } from './tree.ts';

/**
 * Lo poco que hace falta del emulador: cambiar el tamaño, volcar el árbol y pulsar.
 *
 * No instala nada, no escribe en la base de datos y no toca la app: solo mira la pantalla y
 * pulsa donde se le dice. El tamaño se deja como estaba al terminar.
 */
const run = promisify(execFile);

function adbPath(): string {
  const home = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT;
  if (home === undefined || home.length === 0) {
    throw new Error('Define ANDROID_HOME: adb no está en el PATH de este equipo.');
  }
  return `${home}/platform-tools/adb`;
}

export async function adb(...args: string[]): Promise<string> {
  const { stdout } = await run(adbPath(), args, { maxBuffer: 32 * 1024 * 1024 });
  return stdout;
}

export const shell = (command: string): Promise<string> => adb('shell', command);

export async function screenSize(): Promise<Screen> {
  const out = await shell('wm size');
  const found = /(\d+)x(\d+)\s*$/.exec(out.trim().split('\n').at(-1) ?? '');
  if (!found) throw new Error(`No se entiende «wm size»: ${out}`);
  return { width: Number(found[1]), height: Number(found[2]) };
}

export async function density(): Promise<number> {
  const out = await shell('wm density');
  const found = /(\d+)\s*$/.exec(out.trim().split('\n').at(-1) ?? '');
  if (!found) throw new Error(`No se entiende «wm density»: ${out}`);
  return Number(found[1]);
}

/** Ancho en dp para la densidad dada: es lo que decide qué cabe en una fila. */
export const widthDp = (screen: Screen, dpi: number): number => Math.round((screen.width * 160) / dpi);

/** Densidad que deja la pantalla en el ancho pedido, en dp. */
export const densityFor = (screen: Screen, dp: number): number => Math.round((screen.width * 160) / dp);

export const setDensity = (dpi: number): Promise<string> => shell(`wm density ${dpi}`);
export const resetDensity = (): Promise<string> => shell('wm density reset');
export const setFontScale = (scale: number): Promise<string> =>
  shell(`settings put system font_scale ${scale}`);

export async function tree(): Promise<Node[]> {
  // `--compressed` se deja fuera a propósito: comprime el árbol y esconde nodos que importan.
  await shell('uiautomator dump /sdcard/window_dump.xml');
  return parseTree(await shell('cat /sdcard/window_dump.xml'));
}

export const tap = (x: number, y: number): Promise<string> => shell(`input tap ${x} ${y}`);
export const back = (): Promise<string> => shell('input keyevent 4');

export async function screenshot(path: string): Promise<void> {
  const { writeFile } = await import('node:fs/promises');
  const { stdout } = await run(adbPath(), ['exec-out', 'screencap', '-p'], {
    encoding: 'buffer',
    maxBuffer: 64 * 1024 * 1024,
  });
  await writeFile(path, stdout);
}

export const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
