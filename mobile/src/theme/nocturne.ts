import { StyleSheet } from 'react-native';

import { fontFamily } from '@/theme/tokens';

/**
 * Sistema B — «Biblioteca nocturna» (docs/TINTOMO_DESIGN_03_BIBLIOTECA_NOCTURNA.md).
 * Piloto: solo lo usan Inicio y Biblioteca. El resto de pantallas sigue con `tokens.ts`
 * hasta su migración, para que un cambio aquí no las altere sin querer.
 */
const palette = {
  canvas: '#0E1819',
  surface: '#192729',
  raised: '#26383A',
  border: '#35494A',
  /** Añadido: borde de controles. `border.subtle` (#35494A) solo da 1,6:1 y no basta para un control. */
  borderControl: '#6F8A86',
  paper: '#F2EBDD',
  sage: '#B8C8C2',
  mint: '#9CD1BE',
  mintPressed: '#7FB8A4',
  warm: '#D8B075',
  success: '#A8D9AE',
  warning: '#F1C78A',
  error: '#E8A4A0',
} as const;

export const nocturne = {
  bg: { canvas: palette.canvas, surface: palette.surface, raised: palette.raised },
  line: {
    /** Separadores. Decorativo: nunca el único indicio de un control. */
    subtle: palette.border,
    /** Bordes con función; al menos 3:1 sobre las tres superficies. */
    control: palette.borderControl,
  },
  text: { primary: palette.paper, secondary: palette.sage, onAccent: palette.canvas },
  /** Selección, foco y acción principal. */
  accent: { primary: palette.mint, pressed: palette.mintPressed, warm: palette.warm },
  status: { success: palette.success, warning: palette.warning, error: palette.error },
  interaction: { ripple: 'rgba(156, 209, 190, 0.16)' },
} as const;

/** Márgenes laterales: 16 dp hasta 399 dp de ancho; 20 dp a partir de 400. */
export function gutterFor(width: number): number {
  return width >= 400 ? 20 : 16;
}

/**
 * Escala B, en sp. Newsreader para marca, pantalla, sección y título de obra; Plex para lo funcional.
 * Nada limita el aumento del sistema.
 */
export const nType = StyleSheet.create({
  brand: { fontFamily: fontFamily.serifSemiBold, fontSize: 19, lineHeight: 24, letterSpacing: 2, color: palette.paper },
  screenTitle: { fontFamily: fontFamily.serifSemiBold, fontSize: 26, lineHeight: 32, color: palette.paper },
  sectionTitle: { fontFamily: fontFamily.serifMedium, fontSize: 20, lineHeight: 26, color: palette.paper },
  workTitle: { fontFamily: fontFamily.serifMedium, fontSize: 17, lineHeight: 22, color: palette.paper },
  /** Título bajo una portada estrecha de estante (≈ 88 dp). */
  tileTitle: { fontFamily: fontFamily.serifMedium, fontSize: 15, lineHeight: 19, color: palette.paper },
  body: { fontFamily: fontFamily.sans, fontSize: 15, lineHeight: 22, color: palette.paper },
  bodyStrong: { fontFamily: fontFamily.sansMedium, fontSize: 15, lineHeight: 22, color: palette.paper },
  meta: { fontFamily: fontFamily.sans, fontSize: 13, lineHeight: 18, color: palette.sage },
  metaStrong: { fontFamily: fontFamily.sansMedium, fontSize: 13, lineHeight: 18, color: palette.paper },
  label: { fontFamily: fontFamily.sansMedium, fontSize: 12, lineHeight: 16, color: palette.sage },
  quote: { fontFamily: fontFamily.serifItalic, fontSize: 15, lineHeight: 22, color: palette.paper },
});

export type NTypeVariant = keyof typeof nType;
