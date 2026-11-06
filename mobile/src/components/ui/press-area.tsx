import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { color, interaction } from '@/theme/tokens';

interface PressAreaProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Sustituye la respuesta por defecto, por ejemplo en un botón relleno. */
  pressedStyle?: StyleProp<ViewStyle>;
}

/** Todo lo pulsable pasa por aquí para que el toque siempre tenga respuesta visible. */
export function PressArea({ style, pressedStyle = styles.pressed, ...props }: PressAreaProps) {
  return (
    <Pressable
      android_ripple={{ color: color.interaction.ripple, foreground: true }}
      style={({ pressed }) => [style, pressed && pressedStyle]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({ pressed: { opacity: interaction.pressedOpacity } });
