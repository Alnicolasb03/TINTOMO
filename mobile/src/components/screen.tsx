import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { use, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { DemoBanner } from '@/components/demo-banner';
import { strings } from '@/i18n/es';
import { PressArea } from '@/components/ui/press-area';
import { color, CONTENT_MAX_WIDTH, space, TOUCH_TARGET } from '@/theme/tokens';

interface ScreenProps {
  /** Sin título, la pantalla pone su propia cabecera. */
  title?: string;
  intro?: string;
  /** Muestra el botón de volver en las pantallas de detalle. */
  back?: boolean;
  /** Sustituye al aviso de demo; debe incluir su propio aviso. */
  header?: ReactNode;
  /** Separación entre bloques; por defecto, entre grupos relacionados. */
  gap?: number;
  children: ReactNode;
}

export function Screen({ title, intro, back = false, header, gap = space[6], children }: ScreenProps) {
  const router = useRouter();
  const insets = use(SafeAreaInsetsContext);
  // Fuera de las pestañas no hay barra que guarde el margen inferior del sistema.
  const inTabs = use(BottomTabBarHeightContext) !== undefined;
  const bottomInset = inTabs ? 0 : (insets?.bottom ?? 0);
  // Un enlace directo puede llegar sin historial: entonces Volver lleva a Inicio.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: bottomInset }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.content, { gap }]}>
          {header ?? <DemoBanner />}
          {back ? (
            <PressArea
              accessibilityRole="button"
              accessibilityLabel={strings.common.back}
              onPress={goBack}
              style={styles.back}>
              <Ionicons name="chevron-back" size={22} color={color.text.primary} />
              <AppText variant="meta">{strings.common.back}</AppText>
            </PressArea>
          ) : null}
          {title ? (
            <View style={styles.title}>
              <AppText variant="screenTitle" accessibilityRole="header">
                {title}
              </AppText>
              {intro ? <AppText variant="meta">{intro}</AppText> : null}
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.bg.base },
  scroll: { alignItems: 'center' },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    padding: space[4],
    paddingBottom: space[12],
  },
  title: { gap: space[2] },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: TOUCH_TARGET,
    paddingRight: space[4],
    marginVertical: -space[2],
  },
});
