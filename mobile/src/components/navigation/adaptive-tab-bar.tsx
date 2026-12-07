import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';

import { AppText } from '@/components/app-text';
import {
  activeModeWidths,
  estimateLabelWidth,
  TAB_ITEM_PADDING_X,
  tabBarMode,
} from '@/components/navigation/tab-bar-layout';
import { tabItemFor } from '@/components/navigation/tab-items';
import { PressArea } from '@/components/ui/press-area';
import { TabLabel } from '@/components/ui/tab-label';
import { nocturne } from '@/theme/nocturne';
import { border, color, radius, space, TOUCH_TARGET } from '@/theme/tokens';

const ICON_SIZE = 24;

/**
 * La barra adopta la paleta «Biblioteca nocturna» solo cuando la pestaña activa
 * ya está migrada, para no mezclar paletas en una misma pantalla. El resto sigue igual.
 *
 * Empezó como piloto (DESIGN-03A) en Inicio y Biblioteca; Explorar se suma en
 * DEMO-01 etapa D. Quedan Comunidad y Perfil.
 */
// Las cinco pestañas usan ya el sistema B. La paleta antigua se queda para una ruta sin
// nombre, que es la que aparece antes de que el navegador sepa dónde está.
const MIGRATED_ROUTES = new Set(['index', 'biblioteca', 'explorar', 'comunidad', 'perfil']);
const LEGACY = { bg: color.bg.base, line: color.line.subtle, active: color.accent.primary, idle: color.text.secondary };
const NOCTURNE = { bg: nocturne.bg.canvas, line: nocturne.line.subtle, active: nocturne.accent.primary, idle: nocturne.text.secondary };

export function tabBarPalette(activeRoute: string | undefined) {
  return activeRoute && MIGRATED_ROUTES.has(activeRoute) ? NOCTURNE : LEGACY;
}
const HINT_MS = 1500;

/** Anchos naturales medidos, válidos solo para el aumento de texto con que se midieron. */
interface Measured {
  fontScale: number;
  widths: Record<string, number>;
}

function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}

/**
 * Barra inferior de dos modos. Mide sus etiquetas con el texto real del sistema y,
 * si las cinco no caben, muestra solo la activa. El nombre de cada pestaña sigue
 * siempre disponible para el lector de pantalla y con una pulsación larga.
 */
export function AdaptiveTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const [barWidth, setBarWidth] = useState<number | null>(null);
  const [measured, setMeasured] = useState<Measured>({ fontScale, widths: {} });
  /** Índice de la pestaña cuyo nombre se muestra tras una pulsación larga. */
  const [hint, setHint] = useState<number | null>(null);
  const keyboardVisible = useKeyboardVisible();

  useEffect(() => {
    if (hint === null) return;
    const timer = setTimeout(() => setHint(null), HINT_MS);
    return () => clearTimeout(timer);
  }, [hint]);

  const items = state.routes.map((route) => {
    const item = tabItemFor(route.name);
    const label = item?.label ?? descriptors[route.key]?.options.title ?? route.name;
    return { route, label, icon: item?.icon ?? 'ellipse-outline', iconActive: item?.iconActive ?? 'ellipse' };
  });

  const widths = measured.fontScale === fontScale ? measured.widths : {};
  const labelWidths = items.map(({ label }) => widths[label] ?? estimateLabelWidth(label, fontScale));
  const width = barWidth ?? windowWidth - insets.left - insets.right;
  const mode = tabBarMode(width, labelWidths);
  const split = activeModeWidths(width, items.length, labelWidths[state.index] ?? 0);
  // Ancho siempre explícito, también en modo normal: al cambiar de modo no queda ningún ancho anterior en la vista nativa.
  const widthOf = (index: number) =>
    mode === 'labels' ? width / items.length : index === state.index ? split.active : split.inactive;
  const leftOf = (index: number) => items.slice(0, index).reduce((sum, _, i) => sum + widthOf(i), 0);
  /** Zona del aviso: centrada sobre la pestaña y tan ancha como permita la pantalla, sin cortar palabras. */
  const hintSlot = (index: number) => {
    if (index === 0) return { left: 0, right: 0, alignItems: 'flex-start' as const };
    if (index === items.length - 1) return { left: 0, right: 0, alignItems: 'flex-end' as const };
    const center = leftOf(index) + widthOf(index) / 2;
    const half = Math.min(center, width - center);
    return { left: center - half, width: half * 2, alignItems: 'center' as const };
  };

  const record = (label: string) => (event: LayoutChangeEvent) => {
    const measuredWidth = event.nativeEvent.layout.width;
    setMeasured((current) => {
      const base = current.fontScale === fontScale ? current.widths : {};
      if (base[label] === measuredWidth) return current;
      return { fontScale, widths: { ...base, [label]: measuredWidth } };
    });
  };

  const palette = tabBarPalette(state.routes[state.index]?.name);

  if (keyboardVisible) return null;

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: palette.bg, borderTopColor: palette.line },
        { paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}>
      {/* Medidor invisible: el ancho natural de cada etiqueta con el texto actual. */}
      <View
        style={styles.measure}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {items.map(({ label }) => (
          <TabLabel key={label} color="transparent" onLayout={record(label)}>
            {label}
          </TabLabel>
        ))}
      </View>
      <View
        style={styles.row}
        accessibilityRole="tablist"
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}>
        {/* Nombre de una pestaña sin etiqueta, encima de ella, tras una pulsación larga. */}
        {hint !== null && mode === 'active' && items[hint] ? (
          <View
            style={[styles.hintSlot, hintSlot(hint)]}
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants">
            <View style={styles.hint}>
              <AppText variant="label" style={styles.hintText}>
                {items[hint].label}
              </AppText>
            </View>
          </View>
        ) : null}
        {items.map(({ route, label, icon, iconActive }, index) => {
          const focused = index === state.index;
          const showLabel = mode === 'labels' || focused;
          const tint = focused ? palette.active : palette.idle;
          return (
            <PressArea
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => {
                emitter.emit({ type: 'tabLongPress', target: route.key });
                if (!showLabel) setHint(index);
              }}
              style={[styles.item, { width: widthOf(index) }]}>
              <View style={[styles.indicator, focused && { backgroundColor: palette.active }]} />
              <Ionicons
                name={focused ? iconActive : icon}
                size={ICON_SIZE}
                color={tint}
                accessible={false}
                importantForAccessibility="no"
              />
              {showLabel ? <TabLabel color={tint}>{label}</TabLabel> : null}
            </PressArea>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: color.bg.base,
    borderTopWidth: border.hairline,
    borderTopColor: color.line.subtle,
  },
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 4000,
    alignItems: 'flex-start',
    opacity: 0,
  },
  row: { flexDirection: 'row' },
  item: {
    minHeight: TOUCH_TARGET + space[2],
    minWidth: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1] / 2,
    paddingTop: space[2],
    paddingBottom: space[2],
    paddingHorizontal: TAB_ITEM_PADDING_X,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    left: space[3],
    right: space[3],
    height: border.focus,
    borderRadius: radius.cover,
  },
  hintSlot: { position: 'absolute', bottom: '100%', marginBottom: space[2] },
  hint: {
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.control,
    backgroundColor: color.bg.raised,
    borderWidth: border.thin,
    borderColor: color.line.control,
  },
  hintText: { color: color.text.primary },
});
