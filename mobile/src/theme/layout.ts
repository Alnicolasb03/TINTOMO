import { useEffect } from 'react';
import { PixelRatio, useWindowDimensions } from 'react-native';

import { CONTENT_MAX_WIDTH, space } from '@/theme/tokens';

/** La disposición cambia por niveles según el texto pedido; el texto nunca se limita. */
export type TextLevel = 'normal' | 'large' | 'max';

const LARGE_TEXT_FROM = 1.3;
const MAX_TEXT_FROM = 1.7;

/** Android informa 130 % como 1,2999999: sin margen, el umbral no se alcanzaría nunca. */
const SCALE_EPSILON = 0.01;

export function textLevelOf(fontScale: number): TextLevel {
  if (fontScale >= MAX_TEXT_FROM - SCALE_EPSILON) return 'max';
  return fontScale >= LARGE_TEXT_FROM - SCALE_EPSILON ? 'large' : 'normal';
}

/** Ancho de columna dentro del margen de pantalla. */
export function columnWidth(screenWidth: number, columns: number, gap: number = space[2]): number {
  const content = Math.min(screenWidth, CONTENT_MAX_WIDTH) - space[4] * 2;
  return Math.floor((content - gap * (columns - 1)) / columns);
}

/** Columnas visibles de un estante. La fracción deja asomar la siguiente portada. */
const SHELF_COLUMNS: Record<TextLevel, number> = { normal: 3.6, large: 2.7, max: 1.8 };

export function shelfCoverWidth(screenWidth: number, level: TextLevel): number {
  const columns = SHELF_COLUMNS[level];
  const visible = Math.min(screenWidth, CONTENT_MAX_WIDTH) - space[4];
  return Math.floor((visible - space[2] * Math.floor(columns)) / columns);
}

export function useLayout() {
  const { width, fontScale } = useWindowDimensions();
  const textLevel = textLevelOf(fontScale);
  return { width, fontScale, textLevel, shelfCover: shelfCoverWidth(width, textLevel) };
}

/**
 * Comprobación manual: con EXPO_PUBLIC_DEBUG_METRICS=1, registra lo que React Native
 * entiende por pantalla y texto, sin deducirlo de la configuración del emulador.
 */
export function useMetricsLog() {
  const { width, height, fontScale } = useWindowDimensions();
  useEffect(() => {
    if (process.env.EXPO_PUBLIC_DEBUG_METRICS !== '1') return;
    const density = PixelRatio.get();
    console.log(`[metrics] ${width.toFixed(1)}x${height.toFixed(1)} dp, densidad ${density}, texto ${fontScale}`);
  }, [width, height, fontScale]);
}
