import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Work } from '@/domain/catalog';
import { strings } from '@/i18n/es';
import { colors, spacing, TOUCH_TARGET } from '@/theme/tokens';

export function WorkRow({ work, detail }: { work: Work; detail?: string }) {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
      style={styles.row}>
      <View style={[styles.spine, { backgroundColor: colors[work.ink] }]} />
      <View style={styles.text}>
        <AppText variant="title">{work.title}</AppText>
        <AppText variant="muted">
          {work.creators.join(', ')} · {strings.format[work.format]}
        </AppText>
        {detail ? <AppText variant="label">{detail}</AppText> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'stretch', minHeight: TOUCH_TARGET },
  spine: { width: 10 },
  text: { flex: 1, gap: spacing.xs, paddingVertical: spacing.xs },
});
