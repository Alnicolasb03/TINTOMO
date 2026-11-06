import { StyleSheet, Text } from 'react-native';

import { fontFamily } from '@/theme/tokens';

/** Mayor aumento con el que «Comunidad» cabe en una pestaña de 72 dp (pantalla de 360 dp). */
const MAX_TEXT_SCALE = 1.15;
/** Red de seguridad para pantallas más estrechas que 360 dp. */
const MIN_FONT_SCALE = 0.7;
/** Compensa el relleno interno del botón de pestaña, que `tabBarItemStyle` no alcanza. */
const TAB_BUTTON_PADDING = 5;

interface TabLabelProps {
  children: string;
  color: string;
}

/**
 * Etiqueta de la barra inferior. Sigue el tamaño de texto del sistema hasta un
 * tope común, para que las cinco midan lo mismo y ninguna se recorte.
 */
export function TabLabel({ children, color }: TabLabelProps) {
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={MIN_FONT_SCALE}
      maxFontSizeMultiplier={MAX_TEXT_SCALE}
      style={[styles.label, { color }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    alignSelf: 'stretch',
    marginHorizontal: -TAB_BUTTON_PADDING,
    fontFamily: fontFamily.sans,
    fontSize: 11,
    textAlign: 'center',
  },
});
