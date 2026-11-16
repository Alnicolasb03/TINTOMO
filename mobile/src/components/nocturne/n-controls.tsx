import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { NPress } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { nocturne } from '@/theme/nocturne';
import { fontFamily, radius, space, TOUCH_TARGET } from '@/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Título de sección con un control opcional a la derecha que salta debajo si no cabe. */
export function NSection({ title, caption, trailing, children }: {
  title: string;
  caption?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <NText variant="sectionTitle" accessibilityRole="header" style={styles.sectionTitle}>
          {title}
        </NText>
        {trailing}
      </View>
      {caption ? <NText variant="meta">{caption}</NText> : null}
      {children}
    </View>
  );
}

/**
 * Vistas o modos excluyentes: subrayado menta y texto principal en la opción activa.
 * `wrap` con texto ampliado: cada opción con su ancho y salto de línea, sin partir palabras.
 */
export function NTabs<T extends string>({ options, value, onChange, layout = 'fill', compact = false }: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  layout?: 'fill' | 'wrap';
  compact?: boolean;
}) {
  return (
    <View style={[styles.tabs, layout === 'wrap' && styles.tabsWrap, compact && styles.tabsCompact]} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <NPress
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.tab, layout === 'fill' && styles.tabFill, selected && styles.tabSelected]}>
            <NText variant={compact ? 'metaStrong' : 'bodyStrong'} style={selected ? undefined : styles.tabIdle}>
              {option.label}
            </NText>
          </NPress>
        );
      })}
    </View>
  );
}

/**
 * Filtros: texto con recuento y, al seleccionarse, fondo elevado, borde menta y marca de
 * verificación, para que el estado no dependa solo del color.
 * `wrap` para pocas opciones: saltan de línea y ninguna queda fuera de pantalla con texto ampliado.
 */
export function NChips<T extends string>({ options, value, onChange, layout = 'scroll' }: {
  options: readonly { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  layout?: 'scroll' | 'wrap';
}) {
  const { fontScale } = useWindowDimensions();
  const chips = options.map((option) => {
        const selected = option.value === value;
        const hasCount = option.count !== undefined;
        return (
          <NPress
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={hasCount ? `${option.label}: ${option.count}` : option.label}
            onPress={() => onChange(option.value)}
            style={styles.chipTouch}>
            {/* La píldora sigue midiendo 40 dp; lo que se toca mide 48. El
                margen táctil no vale aquí: dentro de una tira que se desplaza,
                Android no entrega los toques de fuera del padre. Comprobado. */}
            <View style={[styles.chip, selected && styles.chipSelected]}>
              {selected ? <Ionicons name="checkmark" size={Math.round(14 * fontScale)} color={nocturne.accent.primary} /> : null}
              <NText variant={selected ? 'metaStrong' : 'meta'} style={selected ? undefined : styles.chipIdle}>
                {option.label}
                {hasCount ? <NText variant="meta">{`  ${option.count}`}</NText> : null}
              </NText>
            </View>
          </NPress>
        );
      });
  if (layout === 'wrap') return <View style={[styles.chips, styles.chipsWrap]}>{chips}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
      {chips}
    </ScrollView>
  );
}

/** Barra de progreso fina. La cifra siempre va en texto al lado: la barra no es la única pista. */
export function NProgress({ ratio }: { ratio: number }) {
  const percent = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: percent }}>
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

/** Icono + texto. El color refuerza, no informa por sí solo. */
export function NLabel({ icon, children, tint = nocturne.text.secondary }: { icon?: IconName; children: string; tint?: string }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.label}>
      {icon ? (
        <View style={{ height: 18 * fontScale, justifyContent: 'center' }}>
          <Ionicons name={icon} size={Math.round(14 * fontScale)} color={tint} />
        </View>
      ) : null}
      <NText variant="metaStrong" style={[styles.labelText, { color: tint }]}>
        {children}
      </NText>
    </View>
  );
}

/** Separador entre filas: en vez de una tarjeta por elemento. */
export function NDivider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  sectionHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: space[3], rowGap: space[1] },
  sectionTitle: { flexShrink: 1 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: nocturne.line.subtle },
  tabsWrap: { flexWrap: 'wrap', columnGap: space[4] },
  tabsCompact: { borderBottomWidth: 0 },
  tab: {
    minHeight: TOUCH_TARGET,
    minWidth: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[2],
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabFill: { flex: 1 },
  tabSelected: { borderBottomColor: nocturne.accent.primary },
  // Las pestañas inactivas van en regular: el peso también marca la activa.
  tabIdle: { color: nocturne.text.secondary, fontFamily: fontFamily.sans },
  chips: { gap: space[2] },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] },
  /** Lo que recibe el toque: 48 dp, aunque la píldora se vea de 40. */
  chipTouch: { minHeight: TOUCH_TARGET, justifyContent: 'center' },
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: nocturne.line.control,
  },
  chipSelected: { backgroundColor: nocturne.bg.raised, borderColor: nocturne.accent.primary },
  chipIdle: { color: nocturne.text.primary },
  track: { height: 4, borderRadius: 2, backgroundColor: nocturne.bg.raised, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: nocturne.accent.primary },
  label: { flexDirection: 'row', alignItems: 'flex-start', gap: space[1], maxWidth: '100%' },
  labelText: { flexShrink: 1 },
  divider: { height: StyleSheet.hairlineWidth * 2, backgroundColor: nocturne.line.subtle },
});

