import type { DemoActivity, DemoOwnedCopy, DemoReadingEntry, DemoWork } from '@/domain/library';

/** Todo este contenido es inventado: obras, autorías y lectores no existen. */
export const IS_DEMO_DATA = true;

export const demoWorks: readonly DemoWork[] = [
  { id: 'd1', title: 'La cartógrafa de tinta', creator: 'Nerea Prados', format: 'graphicNovel', ink: 'cyan' },
  { id: 'd2', title: 'Mareas de óxido', creator: 'Iván Lorca', format: 'eu', ink: 'magenta' },
  { id: 'd3', title: 'El último tranvía de Kōfu', creator: 'Aoi Hanamura', format: 'manga', ink: 'yellow' },
  { id: 'd4', title: 'Capitana Vértigo', creator: 'Dana Whitlock', format: 'us', ink: 'magenta' },
  { id: 'd5', title: 'Faro de papel', creator: 'Marta Bellver', format: 'eu', ink: 'yellow' },
  { id: 'd6', title: 'Jardín de ceniza', creator: 'Ren Tachibana', format: 'manga', ink: 'cyan' },
];

export const demoReadings: readonly DemoReadingEntry[] = [
  { workId: 'd3', status: 'reading' },
  { workId: 'd1', status: 'finished' },
  { workId: 'd2', status: 'finished' },
  { workId: 'd6', status: 'pending' },
];

export const demoOwnedCopies: readonly DemoOwnedCopy[] = [
  { workId: 'd1', editionLabel: 'Tapa dura, edición ficticia' },
  { workId: 'd4', editionLabel: 'Integral, edición ficticia' },
  { workId: 'd5', editionLabel: 'Rústica, edición ficticia' },
];

export const demoActivity: readonly DemoActivity[] = [
  { id: 'a1', reader: 'lectora_demo', action: 'ha terminado', workId: 'd2' },
  { id: 'a2', reader: 'tebeos_demo', action: 'ha reseñado', workId: 'd3' },
  { id: 'a3', reader: 'viñeta_demo', action: 'ha añadido a una lista', workId: 'd1' },
];
