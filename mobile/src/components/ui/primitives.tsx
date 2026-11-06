import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { decimal } from '@/i18n/format';
import { strings } from '@/i18n/es';
import { PressArea } from '@/components/ui/press-area';
import { color, interaction, radius, space, TOUCH_TARGET } from '@/theme/tokens';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function ProgressBar({ ratio, muted = false }: { ratio: number; muted?: boolean }) {
  const percent = Math.round(ratio * 100);
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      <View
        style={[
          styles.fill,
          { width: `${percent}%`, backgroundColor: muted ? color.state.paused : color.state.reading },
        ]}
      />
    </View>
  );
}

export function StatCounter({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={styles.counter} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="stat">{value}</AppText>
      <AppText variant="label">{label}</AppText>
    </View>
  );
}

export function Tag({ icon, label, tone = 'plain' }: { icon?: IconName; label: string; tone?: 'plain' | 'alert' }) {
  const tint = tone === 'alert' ? color.feedback.warning : color.text.secondary;
  return (
    <View style={styles.tag}>
      {icon ? <Ionicons name={icon} size={13} color={tint} /> : null}
      <AppText variant="label" style={[styles.tagText, { color: tint }]}>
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
        return <Ionicons key={position} name={name} size={14} color={color.rating.star} />;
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
  const tint = primary ? color.text.onAccent : color.text.primary;
  return (
    <PressArea
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      pressedStyle={primary ? styles.buttonPrimaryPressed : undefined}
      style={[styles.button, primary ? styles.buttonPrimary : styles.buttonOutline]}>
      {icon ? <Ionicons name={icon} size={16} color={tint} /> : null}
      <AppText variant="bodyStrong" style={{ color: tint }}>
        {label}
      </AppText>
    </PressArea>
  );
}

export function IconButton({ icon, label, onPress, disabled = false }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <PressArea
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.iconButton, disabled && styles.disabled]}>
      <Ionicons name={icon} size={20} color={color.text.primary} />
    </PressArea>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <AppText variant="meta">{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, backgroundColor: color.line.subtle, borderRadius: radius.control, overflow: 'hidden' },
  fill: { height: '100%' },
  counter: { flex: 1, gap: space[1] },
  tag: { flexDirection: 'row', alignItems: 'center', gap: space[1], maxWidth: '100%' },
  tagText: { flexShrink: 1 },
  stars: { flexDirection: 'row', gap: 2 },
  button: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.control,
  },
  buttonPrimary: { backgroundColor: color.accent.primary },
  buttonPrimaryPressed: { backgroundColor: color.accent.pressed },
  buttonOutline: { borderWidth: 1, borderColor: color.line.subtle },
  iconButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: interaction.disabledOpacity },
  empty: {
    padding: space[6],
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: color.line.subtle,
    borderRadius: radius.control,
  },
});
