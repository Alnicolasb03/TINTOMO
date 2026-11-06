import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { space } from '@/theme/tokens';

/** Estante horizontal a sangre: el contenido llega al borde para insinuar que continúa. */
export function Shelf({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.shelf}
      contentContainerStyle={styles.content}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shelf: { marginHorizontal: -space[4] },
  content: { gap: space[2], paddingHorizontal: space[4], alignItems: 'flex-start' },
});
