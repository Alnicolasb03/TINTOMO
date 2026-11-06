import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, spacing, type InkName } from '@/theme/tokens';

const ROWS = 7;
const COLUMNS = 6;
const CELL = 14;

/** El punto de trama crece hacia la esquina inferior derecha, como un degradado impreso. */
export function dotSize(row: number, column: number): number {
  const progress = (row / (ROWS - 1) + column / (COLUMNS - 1)) / 2;
  return 2 + Math.round(progress * 9);
}

interface GeneratedCoverProps {
  title: string;
  ink: InkName;
}

/**
 * Cubierta tipográfica generada. Las portadas reales tienen derechos propios,
 * así que la interfaz nunca depende de ellas.
 */
export function GeneratedCover({ title, ink }: GeneratedCoverProps) {
  return (
    <View style={styles.cover} accessibilityLabel={`Cubierta generada de ${title}`}>
      <View style={styles.screen}>
        {Array.from({ length: ROWS }, (_, row) => (
          <View key={row} style={styles.row}>
            {Array.from({ length: COLUMNS }, (_, column) => {
              const size = dotSize(row, column);
              return (
                <View key={column} style={styles.cell}>
                  <View
                    style={{
                      width: size,
                      height: size,
                      borderRadius: size / 2,
                      backgroundColor: colors[ink],
                    }}
                  />
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <AppText variant="title" numberOfLines={3} style={styles.title}>
        {title}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: COLUMNS * CELL + spacing.md * 2,
    height: 164,
    padding: spacing.sm,
    backgroundColor: colors.panel,
    overflow: 'hidden',
  },
  screen: { position: 'absolute', right: 0, bottom: 0 },
  row: { flexDirection: 'row' },
  cell: { width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, lineHeight: 19 },
});
