import type { Copy, ReadingLog, WishlistEntry } from '@/domain/library';

const ME = 'u1';

/**
 * Casos que la demo debe mostrar:
 * d2 leída y poseída solo mediante un recopilatorio; d9 leída y sin ejemplar; d7 con ejemplar y sin
 * registro de lectura; d10 pendiente de leer sin ejemplar y además deseada; d6 pendiente con
 * ejemplar digital; d12 deseada sin estar pendiente de leer.
 */
export const demoReadingLogs: readonly ReadingLog[] = [
  { id: 'rl1', userId: ME, workId: 'd3', status: 'reading', progress: { current: 4, total: 12, unit: 'volumes' }, visibility: 'private' },
  { id: 'rl2', userId: ME, workId: 'd8', status: 'reading', progress: { current: 62, total: 148, unit: 'pages' }, visibility: 'private' },
  { id: 'rl3', userId: ME, workId: 'd1', status: 'finished', progress: null, visibility: 'public' },
  { id: 'rl4', userId: ME, workId: 'd2', status: 'finished', progress: null, visibility: 'public' },
  { id: 'rl5', userId: ME, workId: 'd9', status: 'finished', progress: null, visibility: 'private' },
  { id: 'rl6', userId: ME, workId: 'd6', status: 'pending', progress: { current: 0, total: 9, unit: 'volumes' }, visibility: 'private' },
  { id: 'rl7', userId: ME, workId: 'd10', status: 'pending', progress: { current: 0, total: 7, unit: 'volumes' }, visibility: 'private' },
  { id: 'rl8', userId: ME, workId: 'd11', status: 'paused', progress: { current: 7, total: 14, unit: 'chapters' }, visibility: 'private' },
  { id: 'rl9', userId: ME, workId: 'd4', status: 'abandoned', progress: { current: 2, total: 6, unit: 'volumes' }, visibility: 'private' },

  { id: 'rl20', userId: 'u2', workId: 'd1', status: 'finished', progress: null, visibility: 'public' },
  { id: 'rl21', userId: 'u2', workId: 'd5', status: 'finished', progress: null, visibility: 'public' },
  { id: 'rl22', userId: 'u2', workId: 'd12', status: 'finished', progress: null, visibility: 'private' },
  { id: 'rl23', userId: 'u2', workId: 'd3', status: 'reading', progress: { current: 8, total: 12, unit: 'volumes' }, visibility: 'public' },
  { id: 'rl24', userId: 'u3', workId: 'd6', status: 'finished', progress: null, visibility: 'public' },
  { id: 'rl25', userId: 'u4', workId: 'd7', status: 'finished', progress: null, visibility: 'public' },
];

export const demoCopies: readonly Copy[] = [
  { id: 'c1', userId: ME, editionId: 'e1', medium: 'physical', note: 'Firmado en una feria' },
  { id: 'c2', userId: ME, editionId: 'e5', medium: 'physical', note: null },
  { id: 'c3', userId: ME, editionId: 'e3', medium: 'physical', note: 'Regalo' },
  { id: 'c4', userId: ME, editionId: 'e4', medium: 'physical', note: null },
  { id: 'c5', userId: ME, editionId: 'e7', medium: 'digital', note: null },
  { id: 'c6', userId: ME, editionId: 'e8', medium: 'physical', note: null },

  { id: 'c20', userId: 'u2', editionId: 'e1', medium: 'physical', note: null },
  { id: 'c21', userId: 'u2', editionId: 'e6', medium: 'digital', note: null },
  { id: 'c22', userId: 'u3', editionId: 'e9', medium: 'physical', note: null },
];

export const demoWishlist: readonly WishlistEntry[] = [
  { id: 'w1', userId: ME, workId: 'd10', editionId: 'e10' },
  { id: 'w2', userId: ME, workId: 'd12', editionId: null },
];
