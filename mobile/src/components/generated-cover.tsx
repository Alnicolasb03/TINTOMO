import { StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n/es';
import { border, color, COVER_ASPECT, fontFamily, radius, type InkName } from '@/theme/tokens';

const ROWS = 7;
const COLUMNS = 6;
const BASE_WIDTH = 120;
const BASE_CELL = 12;

/** El punto de trama crece hacia la esquina inferior derecha, como un degradado impreso. */
export function dotSize(row: number, column: number): number {
  const progress = (row / (ROWS - 1) + column / (COLUMNS - 1)) / 2;
  return 2 + Math.round(progress * 8);
}

interface GeneratedCoverProps {
  title: string;
  ink: InkName;
  width: number;
  showTitle?: boolean;
  /** Dentro de un elemento pulsable que ya nombra la obra. */
  decorative?: boolean;
}

/**
 * Cubierta tipográfica provisional. No imita una portada real: es el respaldo
 * mientras no exista una imagen con derechos o arte aprobado.
 * El título forma parte del dibujo y escala con la cubierta, no con el texto del
 * sistema; por eso el título real aparece también como texto o nombre accesible.
 */
export function GeneratedCover({ title, ink, width, showTitle = true, decorative = false }: GeneratedCoverProps) {
  const scale = width / BASE_WIDTH;
  const cell = BASE_CELL * scale;
  // La trama cambia de lado según el título para que las cubiertas no parezcan iguales.
  const mirrored = title.length % 2 === 0;
  const fontSize = 15 * scale;

  return (
    <View
      style={[
        styles.cover,
        { width, height: Math.round(width * COVER_ASPECT), backgroundColor: color.inkDeep[ink] },
      ]}
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : 'image'}
      accessibilityLabel={decorative ? undefined : strings.cover.provisional(title)}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'}>
      <View style={[styles.rule, { backgroundColor: color.ink[ink] }]} />
      {showTitle ? (
        <Text
          allowFontScaling={false}
          numberOfLines={4}
          style={[styles.title, { fontSize, lineHeight: fontSize * 1.2, margin: 9 * scale }]}>
          {title}
        </Text>
      ) : null}
      <View
        style={[
          styles.screen,
          mirrored ? styles.left : styles.right,
          mirrored && styles.mirrored,
          { width: cell * COLUMNS, height: cell * ROWS },
        ]}>
        {Array.from({ length: ROWS * COLUMNS }, (_, index) => {
          const row = Math.floor(index / COLUMNS);
          const column = index % COLUMNS;
          const size = dotSize(row, column) * scale;
          return (
            <View
              key={index}
              style={{
                position: 'absolute',
                left: column * cell + (cell - size) / 2,
                top: row * cell + (cell - size) / 2,
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: color.ink[ink],
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    overflow: 'hidden',
    borderRadius: radius.cover,
    borderWidth: border.thin,
    borderColor: color.line.cover,
  },
  rule: { height: border.accent },
  title: { fontFamily: fontFamily.serifSemiBold, color: color.text.primary },
  screen: { position: 'absolute', bottom: 0 },
  right: { right: 0 },
  left: { left: 0 },
  mirrored: { transform: [{ scaleX: -1 }] },
});
