import { StyleSheet } from 'react-native';

/** Primitivos de la paleta «imprenta nocturna». Las pantallas usan `color`, nunca estos valores. */
const palette = {
  night900: '#0B0F12',
  night800: '#141A1E',
  night700: '#1C2328',
  night600: '#262E34',
  night500: '#2C343A',
  slate400: '#76818A',
  slate300: '#9AA2A9',
  slate200: '#B6BCC2',
  paper: '#F3EEE4',
  amber: '#E9B15F',
  amberDeep: '#C9913F',
  blue: '#6FA9DB',
  green: '#6DBB84',
  clay: '#C79A8E',
  orange: '#F0935F',
  coral: '#F2857A',
  cyan: '#4FA8C7',
  magenta: '#E0709A',
  yellow: '#E2B54A',
  cyanDeep: '#14323F',
  magentaDeep: '#3D1A2A',
  yellowDeep: '#352B12',
} as const;

export const color = {
  bg: {
    base: palette.night900,
    surface: palette.night800,
    raised: palette.night700,
    overlay: palette.night600,
  },
  line: {
    /** Decorativo: separadores y pistas. No basta para distinguir un control. */
    subtle: palette.night500,
    /** Bordes con función; al menos 3:1 sobre todas las superficies. */
    control: palette.slate400,
    cover: 'rgba(243, 238, 228, 0.08)',
  },
  text: {
    primary: palette.paper,
    secondary: palette.slate200,
    tertiary: palette.slate300,
    onAccent: palette.night900,
  },
  accent: { primary: palette.amber, pressed: palette.amberDeep },
  rating: { star: palette.amber },
  state: {
    reading: palette.blue,
    finished: palette.green,
    paused: palette.slate200,
    abandoned: palette.clay,
  },
  feedback: { warning: palette.orange, error: palette.coral },
  /** Tintas de avatares y portadas de respaldo. No se usan como color de interfaz. */
  ink: { cyan: palette.cyan, magenta: palette.magenta, yellow: palette.yellow },
  inkDeep: { cyan: palette.cyanDeep, magenta: palette.magentaDeep, yellow: palette.yellowDeep },
  interaction: { ripple: 'rgba(243, 238, 228, 0.12)' },
} as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 12: 48 } as const;

export const radius = { cover: 3, control: 8, sheet: 16, full: 999 } as const;

export const border = {
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  focus: 2,
  accent: 3,
} as const;

export const interaction = { pressedOpacity: 0.72, disabledOpacity: 0.4 } as const;

/** Mínimo táctil recomendado en Android. */
export const TOUCH_TARGET = 48;

/** Ancho máximo del contenido en pantallas grandes. */
export const CONTENT_MAX_WIDTH = 720;

/** Altura de una portada respecto a su ancho: marco único 2:3. */
export const COVER_ASPECT = 1.5;

/** Portadas de tamaño fijo. Las de estante y rejilla se calculan en `theme/layout.ts`. */
export const coverSize = { xs: 40, sm: 56, row: 72 } as const;

/** Cada peso es una familia: Android no sintetiza pesos de una fuente personalizada. */
export const fontFamily = {
  serifMedium: 'Newsreader-Medium',
  serifSemiBold: 'Newsreader-SemiBold',
  serifItalic: 'Newsreader-Italic',
  sans: 'IBMPlexSans-Regular',
  sansMedium: 'IBMPlexSans-Medium',
  sansSemiBold: 'IBMPlexSans-SemiBold',
} as const;

export const typeScale = {
  heroTitle: { fontFamily: fontFamily.serifSemiBold, fontSize: 28, lineHeight: 32, color: color.text.primary },
  screenTitle: { fontFamily: fontFamily.serifSemiBold, fontSize: 24, lineHeight: 30, color: color.text.primary },
  sectionTitle: { fontFamily: fontFamily.serifMedium, fontSize: 18, lineHeight: 24, color: color.text.primary },
  cardTitle: { fontFamily: fontFamily.serifMedium, fontSize: 16, lineHeight: 21, color: color.text.primary },
  body: { fontFamily: fontFamily.sans, fontSize: 15, lineHeight: 22, color: color.text.primary },
  bodyStrong: { fontFamily: fontFamily.sansMedium, fontSize: 15, lineHeight: 22, color: color.text.primary },
  quote: { fontFamily: fontFamily.serifItalic, fontSize: 15, lineHeight: 22, color: color.text.primary },
  meta: { fontFamily: fontFamily.sans, fontSize: 13, lineHeight: 18, color: color.text.secondary },
  label: { fontFamily: fontFamily.sansMedium, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  stat: { fontFamily: fontFamily.sansSemiBold, fontSize: 20, lineHeight: 24, color: color.text.primary },
} as const;

export type TypeVariant = keyof typeof typeScale;
export type InkName = keyof typeof color.ink;
