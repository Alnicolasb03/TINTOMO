import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { decimal } from '@/i18n/format';
import { strings } from '@/i18n/es';
import { colors, radius, spacing, TOUCH_TARGET, type InkName } from '@/theme/tokens';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function ProgressBar({ ratio, ink = 'yellow', muted = false }: { ratio: number; ink?: InkName; muted?: boolean }) {
  const percent = Math.round(ratio * 100);
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      <View
        style={[
          styles.fill,
          { width: `${percent}%`, backgroundColor: muted ? colors.paperMuted : colors[ink] },
        ]}
      />
    </View>
  );
}

export function StatCounter({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={styles.counter} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="display" style={styles.counterValue}>
        {value}
      </AppText>
      <AppText variant="label">{label}</AppText>
    </View>
  );
}

export function Tag({ icon, label, tone = 'plain' }: { icon?: IconName; label: string; tone?: 'plain' | 'alert' }) {
  const color = tone === 'alert' ? colors.yellow : colors.paperMuted;
  return (
    <View style={styles.tag}>
      {icon ? <Ionicons name={icon} size={13} color={color} /> : null}
      <AppText variant="label" style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}

export function RatingStars({ rating }: { rating: number }) {
  return (
    <View
      style={styles.stars}
      accessible
      accessibilityRole="image"
      accessibilityLabel={strings.rating(decimal(rating))}>
      {[1, 2, 3, 4, 5].map((position) => {
        const name: IconName =
          rating >= position ? 'star' : rating >= position - 0.5 ? 'star-half' : 'star-outline';
        return <Ionicons key={position} name={name} size={14} color={colors.yellow} />;
      })}
    </View>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'outline';
  selected?: boolean;
}

export function Button({ label, onPress, icon, variant = 'outline', selected }: ButtonProps) {
  const primary = variant === 'primary';
  const color = primary ? colors.ink : colors.paper;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={[styles.button, primary ? styles.buttonPrimary : styles.buttonOutline]}>
      {icon ? <Ionicons name={icon} size={16} color={color} /> : null}
      <AppText variant="body" style={{ color }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, disabled = false }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.iconButton, disabled && styles.disabled]}>
      <Ionicons name={icon} size={20} color={colors.paper} />
    </Pressable>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <AppText variant="muted">{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, backgroundColor: colors.rule, borderRadius: radius.sm, overflow: 'hidden' },
  fill: { height: '100%' },
  counter: { flex: 1, gap: spacing.xs },
  counterValue: { fontSize: 28, lineHeight: 34 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stars: { flexDirection: 'row', gap: 2 },
  button: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  buttonPrimary: { backgroundColor: colors.yellow },
  buttonOutline: { borderWidth: 1, borderColor: colors.rule },
  iconButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.3 },
  empty: {
    padding: spacing.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.rule,
    borderRadius: radius.sm,
  },
});
