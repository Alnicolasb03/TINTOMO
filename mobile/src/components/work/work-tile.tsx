import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CoverArt } from '@/components/cover-art';
import { PressArea } from '@/components/ui/press-area';
import type { Work } from '@/domain/catalog';
import { space } from '@/theme/tokens';

/** Obra sin caja: la portada es el objeto y el texto la nombra. */
export function WorkTile({ work, width }: { work: Work; width: number }) {
  const router = useRouter();
  const creators = work.creators.join(', ');

  return (
    <PressArea
      accessibilityRole="button"
      accessibilityLabel={`${work.title}. ${creators}`}
      onPress={() => router.push({ pathname: '/obra/[id]', params: { id: work.id } })}
      style={[styles.tile, { width }]}>
      <CoverArt work={work} width={width} decorative />
      <View style={styles.text}>
        <AppText variant="cardTitle">{work.title}</AppText>
        <AppText variant="meta">{creators}</AppText>
      </View>
    </PressArea>
  );
}

const styles = StyleSheet.create({
  tile: { gap: space[2] },
  text: { gap: 2 },
});
