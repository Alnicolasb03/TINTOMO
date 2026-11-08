import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PressArea } from '@/components/ui/press-area';
import { color, space, TOUCH_TARGET } from '@/theme/tokens';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /**
   * `fill`: partes iguales en una fila. `wrap`: cada opción con su ancho natural y
   * salto de línea si no caben, para texto ampliado: ninguna palabra se parte.
   */
  layout?: 'fill' | 'wrap';
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layout = 'fill',
}: SegmentedControlProps<T>) {
  const wrap = layout === 'wrap';
  return (
    <View style={[styles.switcher, wrap && styles.switcherWrap]} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressArea
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.option, wrap ? styles.optionWrap : styles.optionFill, selected && styles.optionSelected]}>
            <AppText variant="body" style={selected ? styles.selectedText : undefined}>
              {option.label}
            </AppText>
          </PressArea>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  switcher: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.line.subtle },
  switcherWrap: { flexWrap: 'wrap', columnGap: space[4] },
  option: {
    minHeight: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
    paddingHorizontal: space[2],
  },
  optionFill: { flex: 1 },
  optionWrap: { minWidth: TOUCH_TARGET },
  optionSelected: { borderBottomColor: color.accent.primary },
  selectedText: { color: color.accent.primary },
});
