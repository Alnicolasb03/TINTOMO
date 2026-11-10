import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { use, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaView } from 'react-native-safe-area-context';

import { NText } from '@/components/nocturne/n-text';
import { PressArea } from '@/components/ui/press-area';
import { strings } from '@/i18n/es';
import { gutterFor, nocturne } from '@/theme/nocturne';
import { CONTENT_MAX_WIDTH, radius, space, TOUCH_TARGET } from '@/theme/tokens';

/**
 * Lienzo del sistema B: fondo verde carbón, márgenes de 16 o 20 dp y cabecera compacta con la
 * marca y un indicador DEMO pequeño. Sustituye a `Screen` solo en las pantallas del piloto.
 */
export function NScreen({ children, title }: { children: ReactNode; title?: string }) {
  const { width } = useWindowDimensions();
  const insets = use(SafeAreaInsetsContext);
  const inTabs = use(BottomTabBarHeightContext) !== undefined;
  const gutter = gutterFor(width);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: inTabs ? 0 : (insets?.bottom ?? 0) }]}
        keyboardShouldPersistTaps="handled">
        <View style={[styles.content, { paddingHorizontal: gutter }]}>
          <NHeader />
          {title ? (
            <NText variant="screenTitle" accessibilityRole="header">
              {title}
            </NText>
          ) : null}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Marca y aviso de demo en una sola línea. El aviso completo va en el nombre accesible. */
export function NHeader() {
  return (
    <View style={styles.header}>
      <NText variant="brand">{strings.brand}</NText>
      <View style={styles.demo} accessible accessibilityLabel={strings.demo}>
        <NText variant="label">{strings.demoShort}</NText>
      </View>
    </View>
  );
}

/** Pulsable del sistema B: la misma respuesta táctil, con el tono menta. */
export function NPress(props: React.ComponentProps<typeof PressArea>) {
  return <PressArea android_ripple={{ color: nocturne.interaction.ripple, foreground: true }} {...props} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: nocturne.bg.canvas },
  scroll: { alignItems: 'center' },
  content: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, paddingTop: space[2], paddingBottom: space[8], gap: space[6] },
  header: { minHeight: TOUCH_TARGET, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3] },
  demo: {
    paddingHorizontal: space[2],
    borderWidth: 1,
    borderColor: nocturne.line.control,
    borderRadius: radius.full,
  },
});
