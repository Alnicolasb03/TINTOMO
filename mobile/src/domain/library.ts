import type { InkName } from '@/theme/tokens';

/**
 * Tipos de presentación de la demo. El modelo completo está en docs/CAT_01_MODELO_DATOS.md.
 * Lectura y propiedad son independientes: una obra puede estar leída sin poseerse y al revés.
 */
export type FormatKey = 'manga' | 'us' | 'eu' | 'graphicNovel';
export type ReadingStatus = 'reading' | 'finished' | 'pending';

export interface DemoWork {
  id: string;
  title: string;
  creator: string;
  format: FormatKey;
  ink: InkName;
}

export interface DemoReadingEntry {
  workId: string;
  status: ReadingStatus;
}

export interface DemoOwnedCopy {
  workId: string;
  editionLabel: string;
}

export interface DemoActivity {
  id: string;
  reader: string;
  action: string;
  workId: string;
}

export function worksById(works: readonly DemoWork[]): Map<string, DemoWork> {
  return new Map(works.map((work) => [work.id, work]));
}
