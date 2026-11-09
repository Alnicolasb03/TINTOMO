import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Work } from '@/domain/catalog';
import { sectionOf } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { PressArea } from '@/components/ui/press-area';
import { color, space, TOUCH_TARGET } from '@/theme/tokens';

export function WorkRow({ work, detail }: { work: Work; detail?: string }) {
  const router = useRouter();

  return (
    <PressArea
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
      style={styles.row}>
      <View style={[styles.spine, { backgroundColor: color.ink[work.ink] }]} />
      <View style={styles.text}>
        <AppText variant="sectionTitle">{work.title}</AppText>
        <AppText variant="meta">
          {work.creators.join(', ')} · {strings.sectionItem[sectionOf(work) ?? 'other']}
        </AppText>
        {detail ? <AppText variant="label">{detail}</AppText> : null}
      </View>
    </PressArea>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[4], alignItems: 'stretch', minHeight: TOUCH_TARGET },
  spine: { width: 10 },
  text: { flex: 1, gap: space[1], paddingVertical: space[1] },
});
