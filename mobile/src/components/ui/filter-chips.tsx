import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, radius, spacing } from '@/theme/tokens';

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
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={hasCount ? `${option.label}: ${option.count}` : option.label}
            onPress={() => onChange(option.value)}
            hitSlop={{ top: 4, bottom: 4 }}
            style={[styles.chip, selected && styles.chipSelected]}>
            <AppText variant="muted" style={selected ? styles.selectedText : styles.text}>
              {option.label}
              {hasCount ? `  ${option.count}` : ''}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  chipSelected: { backgroundColor: colors.paper, borderColor: colors.paper },
  text: { color: colors.paper },
  selectedText: { color: colors.ink },
});
