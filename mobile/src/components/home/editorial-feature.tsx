import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CoverArt } from '@/components/cover-art';
import { PressArea } from '@/components/ui/press-area';
import type { Work } from '@/domain/catalog';
import type { ReadingList } from '@/domain/social';
import { strings } from '@/i18n/es';
import { columnWidth } from '@/theme/layout';
import { color, radius, space } from '@/theme/tokens';

const COVERS = 3;

/**
 * Selección de demostración: una lista fijada a mano, no el resultado de un algoritmo.
 * Lo dice en pantalla para no sugerir una personalización que no existe.
 */
export function EditorialFeature({ list, works }: { list: ReadingList; works: readonly Work[] }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  // El panel añade su relleno al margen de pantalla.
  const coverWidth = columnWidth(width - space[3] * 2, COVERS);

  return (
    <PressArea
      accessibilityRole="button"
      accessibilityLabel={`${strings.home.editorialKicker}. ${list.title}. ${list.description}`}
      onPress={() => router.push({ pathname: '/lista/[id]', params: { id: list.id } })}
      style={styles.panel}>
      <View style={styles.covers}>
        {works.slice(0, COVERS).map((work) => (
          <CoverArt key={work.id} work={work} width={coverWidth} decorative />
        ))}
      </View>
      <View style={styles.text}>
        <AppText variant="label" style={styles.kicker}>
          {strings.home.editorialKicker}
        </AppText>
        <AppText variant="screenTitle">{list.title}</AppText>
        <AppText variant="quote">{list.description}</AppText>
        <AppText variant="meta">{strings.home.editorialNote}</AppText>
      </View>
    </PressArea>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: space[3],
    padding: space[3],
    backgroundColor: color.bg.surface,
    borderRadius: radius.control,
  },
  covers: { flexDirection: 'row', gap: space[2] },
  text: { gap: space[1] },
  kicker: { color: color.accent.primary },
});
