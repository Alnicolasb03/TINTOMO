import { TOUCH_TARGET } from '@/theme/tokens';

/**
 * `labels`: las cinco pestañas con su nombre.
 * `active`: solo la activa muestra el nombre; las demás, el icono.
 */
export type TabBarMode = 'labels' | 'active';

/** Tamaño de la etiqueta antes del aumento del sistema, que nunca se limita. */
export const TAB_LABEL_SIZE = 12;
export const TAB_LABEL_LINE = 16;
/** Aire mínimo a cada lado de la etiqueta dentro de su pestaña. */
export const TAB_ITEM_PADDING_X = 4;

/** Proporción media de un carácter de Plex Sans Medium respecto a su cuerpo. */
const AVERAGE_CHAR_WIDTH = 0.5;

/**
 * Solo para el primer fotograma, antes de la medida real del texto, y para las
 * pruebas sin motor de maquetación. La decisión definitiva usa lo medido.
 */
export function estimateLabelWidth(label: string, fontScale: number): number {
  return label.length * TAB_LABEL_SIZE * fontScale * AVERAGE_CHAR_WIDTH;
}

/** Caben las cinco si la etiqueta más ancha cabe en su parte del ancho real de la barra. */
export function tabBarMode(barWidth: number, labelWidths: readonly number[]): TabBarMode {
  if (labelWidths.length === 0 || barWidth <= 0) return 'labels';
  const slot = barWidth / labelWidths.length;
  const widest = Math.max(...labelWidths);
  return Math.ceil(widest) + TAB_ITEM_PADDING_X * 2 <= slot ? 'labels' : 'active';
}

/**
 * Reparto del modo `active`: la pestaña activa recibe lo que pide su etiqueta y
 * las demás se quedan con el resto, sin bajar del mínimo táctil ni superar un
 * quinto. Si aun así no cabe, la etiqueta pasa a dos líneas: nunca se recorta.
 */
export function activeModeWidths(
  barWidth: number,
  count: number,
  activeLabelWidth: number,
): { active: number; inactive: number } {
  if (count <= 1) return { active: barWidth, inactive: 0 };
  const needed = Math.ceil(activeLabelWidth) + TAB_ITEM_PADDING_X * 2;
  const share = (barWidth - needed) / (count - 1);
  const inactive = Math.max(TOUCH_TARGET, Math.min(barWidth / count, share));
  return { active: barWidth - inactive * (count - 1), inactive };
}
