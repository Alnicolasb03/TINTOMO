import { StyleSheet, Text, type LayoutChangeEvent } from 'react-native';

import { TAB_LABEL_LINE, TAB_LABEL_SIZE } from '@/components/navigation/tab-bar-layout';
import { fontFamily } from '@/theme/tokens';

interface TabLabelProps {
  children: string;
  color: string;
  /** Solo para medir el ancho natural de la etiqueta. */
  onLayout?: (event: LayoutChangeEvent) => void;
}

/**
 * Etiqueta de la barra inferior. Crece con el texto del sistema sin tope ni
 * reducción automática; si no cabe, la barra cambia de modo en lugar de encogerla.
 */
export function TabLabel({ children, color, onLayout }: TabLabelProps) {
  return (
    <Text style={[styles.label, { color }]} onLayout={onLayout}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamily.sansMedium,
    fontSize: TAB_LABEL_SIZE,
    lineHeight: TAB_LABEL_LINE,
    textAlign: 'center',
  },
});
