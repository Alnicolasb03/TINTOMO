import type { Edition, Work } from '@/domain/catalog';

/** Obras, autorías y editoriales inventadas. Ningún dato corresponde a una publicación real. */
export const demoWorks: readonly Work[] = [
  { id: 'd1', title: 'La cartógrafa de tinta', creators: ['Nerea Prados'], tradition: 'comic_spanish', workFormats: ['novela_grafica'], ink: 'cyan', volumes: null, cover: null },
  { id: 'd2', title: 'Mareas de óxido', creators: ['Iván Lorca'], tradition: 'comic_spanish', workFormats: [], ink: 'magenta', volumes: 3, cover: null },
  { id: 'd3', title: 'El último tranvía de Kōfu', creators: ['Aoi Hanamura'], tradition: 'manga', workFormats: [], ink: 'yellow', volumes: 12, cover: null },
  { id: 'd4', title: 'Capitana Vértigo', creators: ['Dana Whitlock'], tradition: 'comic_us', workFormats: [], ink: 'magenta', volumes: 6, cover: null },
  { id: 'd5', title: 'Faro de papel', creators: ['Marta Bellver'], tradition: 'comic_spanish', workFormats: [], ink: 'yellow', volumes: null, cover: null },
  { id: 'd6', title: 'Jardín de ceniza', creators: ['Ren Tachibana'], tradition: 'manga', workFormats: [], ink: 'cyan', volumes: 9, cover: null },
  { id: 'd7', title: 'Ciudad sin eco', creators: ['Lucía Ferrer', 'Pol Andreu'], tradition: 'comic_spanish', workFormats: ['novela_grafica'], ink: 'magenta', volumes: null, cover: null },
  { id: 'd8', title: 'Noche de grúas', creators: ['Sam Okafor'], tradition: 'comic_us', workFormats: [], ink: 'cyan', volumes: 4, cover: null },
  { id: 'd9', title: 'El herbario mudo', creators: ['Clara Sanz'], tradition: 'comic_spanish', workFormats: ['novela_grafica'], ink: 'yellow', volumes: null, cover: null },
  { id: 'd10', title: 'Hijas del monzón', creators: ['Mei Takara'], tradition: 'manga', workFormats: [], ink: 'magenta', volumes: 7, cover: null },
  { id: 'd11', title: 'Los relojes de sal', creators: ['Hugo Vidal'], tradition: 'bande_dessinee', workFormats: [], ink: 'cyan', volumes: 2, cover: null },
  { id: 'd12', title: 'Sótano azul', creators: ['Ada Lindqvist'], tradition: 'comic_us', workFormats: [], ink: 'yellow', volumes: null, cover: null },
];

const PUBLISHER_A = 'Ediciones Albor (ficticia)';
const PUBLISHER_B = 'Sello Trama (ficticio)';

export const demoEditions: readonly Edition[] = [
  { id: 'e1', workIds: ['d1'], title: 'La cartógrafa de tinta', publisher: PUBLISHER_A, year: 2023, binding: 'hardcover', isbn: null },
  { id: 'e2', workIds: ['d2'], title: 'Mareas de óxido, tomo 1', publisher: PUBLISHER_B, year: 2021, binding: 'paperback', isbn: null },
  // Recopilatorio: una edición, dos obras.
  { id: 'e3', workIds: ['d2', 'd5'], title: 'Costa Norte. Recopilatorio', publisher: PUBLISHER_A, year: 2024, binding: 'hardcover', isbn: null },
  { id: 'e4', workIds: ['d3'], title: 'El último tranvía de Kōfu, tomo 1', publisher: PUBLISHER_B, year: 2022, binding: 'paperback', isbn: null },
  { id: 'e5', workIds: ['d4'], title: 'Capitana Vértigo. Integral', publisher: PUBLISHER_A, year: 2020, binding: 'hardcover', isbn: null },
  { id: 'e6', workIds: ['d4'], title: 'Capitana Vértigo, edición digital', publisher: PUBLISHER_A, year: 2022, binding: 'digital', isbn: null },
  { id: 'e7', workIds: ['d6'], title: 'Jardín de ceniza, tomo 1', publisher: PUBLISHER_B, year: 2024, binding: 'digital', isbn: null },
  { id: 'e8', workIds: ['d7'], title: 'Ciudad sin eco', publisher: PUBLISHER_B, year: 2025, binding: 'hardcover', isbn: null },
  { id: 'e9', workIds: ['d9'], title: 'El herbario mudo', publisher: PUBLISHER_A, year: 2019, binding: 'paperback', isbn: null },
  { id: 'e10', workIds: ['d10'], title: 'Hijas del monzón, tomo 1', publisher: PUBLISHER_B, year: 2023, binding: 'paperback', isbn: null },
];
