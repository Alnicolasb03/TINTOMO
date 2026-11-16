import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PressArea } from '@/components/ui/press-area';
import { color, radius, space, TOUCH_TARGET } from '@/theme/tokens';

interface FilterChipsProps<T extends string> {
  options: readonly { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterChips<T extends string>({ options, value, onChange }: FilterChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled">
      {options.map((option) => {
        const selected = option.value === value;
        const hasCount = option.count !== undefined;
        return (
          <PressArea
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={hasCount ? `${option.label}: ${option.count}` : option.label}
            onPress={() => onChange(option.value)}
            style={styles.chipTouch}>
            {/* Igual que en n-controls: la píldora se ve de 40 dp y lo que se
                toca mide 48. El margen táctil no llega dentro de la tira. */}
            <View style={[styles.chip, selected && styles.chipSelected]}>
              <AppText variant="meta" style={selected ? styles.selectedText : styles.text}>
                {option.label}
                {hasCount ? `  ${option.count}` : ''}
              </AppText>
            </View>
          </PressArea>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: space[2] },
  /** Zona de toque de 48 dp alrededor de la píldora de 40. */
  chipTouch: { minHeight: TOUCH_TARGET, justifyContent: 'center' },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color.line.subtle,
  },
  chipSelected: { backgroundColor: color.text.primary, borderColor: color.text.primary },
  text: { color: color.text.primary },
  selectedText: { color: color.bg.base },
});
