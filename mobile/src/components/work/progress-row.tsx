import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CoverArt } from '@/components/cover-art';
import { progressText } from '@/components/library/library-cards';
import { ProgressBar } from '@/components/ui/primitives';
import { PressArea } from '@/components/ui/press-area';
import type { Work } from '@/domain/catalog';
import { progressRatio, type ReadingLog } from '@/domain/library';
import { sectionOf } from '@/domain/taxonomy';
import { strings } from '@/i18n/es';
import { useLayout } from '@/theme/layout';
import { coverSize, space, TOUCH_TARGET } from '@/theme/tokens';

/** Lectura en curso. Con el texto al máximo, la portada cede ancho a las palabras. */
export function ProgressRow({ log, work }: { log: ReadingLog; work: Work }) {
  const router = useRouter();
  const { textLevel } = useLayout();
  const ratio = progressRatio(log);
  const detail = progressText(log);
  const cover = textLevel === 'max' ? coverSize.sm : coverSize.row;
  const byline = `${work.creators.join(', ')} · ${strings.sectionItem[sectionOf(work) ?? 'other']}`;

  return (
    <PressArea
      accessibilityRole="button"
      accessibilityLabel={[work.title, byline, detail].filter(Boolean).join('. ')}
      onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
      style={styles.row}>
      <CoverArt work={work} width={cover} showTitle={false} decorative />
      <View style={styles.text}>
        <AppText variant="cardTitle">{work.title}</AppText>
        <AppText variant="meta">{byline}</AppText>
        {ratio !== null && ratio > 0 ? <ProgressBar ratio={ratio} /> : null}
        {detail ? <AppText variant="meta">{detail}</AppText> : null}
      </View>
    </PressArea>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[3], minHeight: TOUCH_TARGET },
  text: { flex: 1, gap: space[1], justifyContent: 'center' },
});
