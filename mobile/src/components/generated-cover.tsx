import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, type InkName } from '@/theme/tokens';

const ROWS = 7;
const COLUMNS = 6;
const BASE_WIDTH = 116;
const BASE_CELL = 14;
const ASPECT = 1.41;

/** El punto de trama crece hacia la esquina inferior derecha, como un degradado impreso. */
export function dotSize(row: number, column: number): number {
  const progress = (row / (ROWS - 1) + column / (COLUMNS - 1)) / 2;
  return 2 + Math.round(progress * 9);
}

interface GeneratedCoverProps {
  title: string;
  ink: InkName;
  width?: number;
  /** En tamaños pequeños el título va fuera de la cubierta. */
  showTitle?: boolean;
}

/**
 * Cubierta tipográfica generada. Las portadas reales tienen derechos propios,
 * así que la interfaz nunca depende de ellas.
 */
export function GeneratedCover({ title, ink, width = BASE_WIDTH, showTitle = true }: GeneratedCoverProps) {
  const scale = width / BASE_WIDTH;
  const cell = BASE_CELL * scale;
  // La trama cambia de lado según el título para que las cubiertas no parezcan iguales.
  const mirrored = title.length % 2 === 0;

  return (
    <View
      style={[styles.cover, { width, height: width * ASPECT, padding: 8 * scale }]}
      accessible
      accessibilityLabel={`Cubierta generada de ${title}`}>
      <View style={[styles.screen, mirrored ? styles.left : styles.right, mirrored && styles.mirrored]}>
        {Array.from({ length: ROWS }, (_, row) => (
          <View key={row} style={styles.row}>
            {Array.from({ length: COLUMNS }, (_, column) => {
              const size = dotSize(row, column) * scale;
              return (
                <View key={column} style={[styles.cell, { width: cell, height: cell }]}>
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
      {showTitle ? (
        <AppText
          variant="title"
          numberOfLines={3}
          style={{ fontSize: 15 * scale, lineHeight: 19 * scale }}>
          {title}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { backgroundColor: colors.panelRaised, overflow: 'hidden' },
  screen: { position: 'absolute', bottom: 0 },
  right: { right: 0 },
  left: { left: 0 },
  mirrored: { transform: [{ scaleX: -1 }] },
  row: { flexDirection: 'row' },
  cell: { alignItems: 'center', justifyContent: 'center' },
});
