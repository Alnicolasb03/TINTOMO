import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { DemoBanner } from '@/components/demo-banner';
import { colors, spacing } from '@/theme/tokens';

interface ScreenProps {
  title: string;
  intro?: string;
  children: ReactNode;
}

export function Screen({ title, intro, children }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <DemoBanner />
        <View style={styles.header}>
          <AppText variant="display" accessibilityRole="header">
            {title}
          </AppText>
          {intro ? <AppText variant="muted">{intro}</AppText> : null}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ink },
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  header: { gap: spacing.sm },
});
