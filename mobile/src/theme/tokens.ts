import { Platform } from 'react-native';

/** Paleta "imprenta nocturna": tinta azul, papel envejecido y tintas de cuatricromía. */
export const colors = {
  ink: '#10141F',
  panel: '#1A2030',
  panelRaised: '#232B40',
  rule: '#2E3650',
  paper: '#EFE7D6',
  paperMuted: '#A7ADBD',
  cyan: '#4FA8C7',
  magenta: '#C9527E',
  yellow: '#E2B54A',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const radius = { sm: 4, md: 8, pill: 999 } as const;

/** Mínimo táctil recomendado en Android. */
export const TOUCH_TARGET = 48;

/** Ancho máximo del contenido en pantallas grandes. */
export const CONTENT_MAX_WIDTH = 720;

export const fonts = {
  display: Platform.select({ android: 'serif', ios: 'Georgia', default: 'Georgia, serif' }),
  body: Platform.select({ android: 'sans-serif', ios: 'System', default: 'system-ui, sans-serif' }),
  label: Platform.select({ android: 'monospace', ios: 'Menlo', default: 'ui-monospace, monospace' }),
} as const;

export const typeScale = {
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: colors.paper },
  title: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: colors.paper },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.paper },
  muted: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.paperMuted },
  label: {
    fontFamily: fonts.label,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
    color: colors.paperMuted,
  },
} as const;

export type TypeVariant = keyof typeof typeScale;
export type InkName = 'cyan' | 'magenta' | 'yellow';
