import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PressArea } from '@/components/ui/press-area';
import { color, space, TOUCH_TARGET } from '@/theme/tokens';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.switcher} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressArea
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.option, selected && styles.optionSelected]}>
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
  option: {
    flex: 1,
    minHeight: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
    paddingHorizontal: space[2],
  },
  optionSelected: { borderBottomColor: color.accent.primary },
  selectedText: { color: color.accent.primary },
});
