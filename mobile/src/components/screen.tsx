import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { DemoBanner } from '@/components/demo-banner';
import { strings } from '@/i18n/es';
import { colors, CONTENT_MAX_WIDTH, spacing, TOUCH_TARGET } from '@/theme/tokens';

interface ScreenProps {
  /** Sin título, la pantalla pone su propia cabecera. */
  title?: string;
  intro?: string;
  /** Muestra el botón de volver en las pantallas de detalle. */
  back?: boolean;
  children: ReactNode;
}

export function Screen({ title, intro, back = false, children }: ScreenProps) {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <DemoBanner />
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={strings.common.back}
              onPress={() => router.back()}
              style={styles.back}>
              <Ionicons name="chevron-back" size={22} color={colors.paper} />
              <AppText variant="muted">{strings.common.back}</AppText>
            </Pressable>
          ) : null}
          {title ? (
            <View style={styles.header}>
              <AppText variant="display" accessibilityRole="header">
                {title}
              </AppText>
              {intro ? <AppText variant="muted">{intro}</AppText> : null}
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ink },
  scroll: { alignItems: 'center' },
  content: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    padding: spacing.md,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: { gap: spacing.sm },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    minHeight: TOUCH_TARGET,
    paddingRight: spacing.md,
    marginVertical: -spacing.sm,
  },
});
