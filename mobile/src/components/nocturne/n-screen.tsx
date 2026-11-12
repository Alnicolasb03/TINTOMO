import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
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
 * `demo={false}` en pantallas con datos reales de la cuenta; `back` en las apiladas sobre las pestañas.
 */
export function NScreen({ children, title, demo = true, back = false }: { children: ReactNode; title?: string; demo?: boolean; back?: boolean }) {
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
          {back ? <NBack /> : null}
          <NHeader demo={demo} />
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
export function NHeader({ demo = true }: { demo?: boolean }) {
  return (
    <View style={styles.header}>
      <NText variant="brand">{strings.brand}</NText>
      {demo ? (
        <View style={styles.demo} accessible accessibilityLabel={strings.demo}>
          <NText variant="label">{strings.demoShort}</NText>
        </View>
      ) : null}
    </View>
  );
}

/** Volver: en pantallas apiladas, con destino de vuelta aunque se llegue por un enlace. */
export function NBack() {
  const router = useRouter();
  const { fontScale } = useWindowDimensions();
  return (
    <NPress
      accessibilityRole="button"
      accessibilityLabel={strings.common.back}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/biblioteca'))}
      style={styles.back}>
      <Ionicons name="chevron-back" size={Math.round(20 * fontScale)} color={nocturne.accent.primary} />
      <NText variant="bodyStrong" style={{ color: nocturne.accent.primary }}>
        {strings.common.back}
      </NText>
    </NPress>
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
  back: { minHeight: TOUCH_TARGET, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: space[1], paddingRight: space[3] },
  header: { minHeight: TOUCH_TARGET, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3] },
  demo: {
    paddingHorizontal: space[2],
    borderWidth: 1,
    borderColor: nocturne.line.control,
    borderRadius: radius.full,
  },
});
