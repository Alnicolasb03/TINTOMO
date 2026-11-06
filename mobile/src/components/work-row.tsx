import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { DemoWork } from '@/domain/library';
import { strings } from '@/i18n/es';
import { colors, spacing } from '@/theme/tokens';

export function WorkRow({ work, detail }: { work: DemoWork; detail?: string }) {
  return (
    <View style={styles.row}>
      <View style={[styles.spine, { backgroundColor: colors[work.ink] }]} />
      <View style={styles.text}>
        <AppText variant="title">{work.title}</AppText>
        <AppText variant="muted">
          {work.creator} · {strings.format[work.format]}
        </AppText>
        {detail ? <AppText variant="label">{detail}</AppText> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'stretch' },
  spine: { width: 10 },
  text: { flex: 1, gap: spacing.xs, paddingVertical: spacing.xs },
});
