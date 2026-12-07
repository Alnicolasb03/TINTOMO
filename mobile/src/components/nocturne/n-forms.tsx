import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, useWindowDimensions, View, type TextInputProps } from 'react-native';

import { NPress } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { nocturne, nType } from '@/theme/nocturne';
import { radius, space, TOUCH_TARGET } from '@/theme/tokens';

/** Campo con etiqueta visible: la etiqueta no desaparece al escribir y es también su nombre accesible. */
export function NField({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={styles.field}>
      {/* El rótulo se anuncia y después el campo lo repite. Se intentó callarlo con
          `importantForAccessibility`, en el Text y en un View que lo envuelve: en este React
          Native ninguna de las dos llega a la vista nativa, y el nodo sigue en el volcado.
          Se deja como está, con la redundancia escrita en docs/DEMO_01_CALIDAD.md. */}
      <NText variant="metaStrong">{label}</NText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={nocturne.text.secondary}
        selectionColor={nocturne.accent.primary}
        style={styles.input}
        {...props}
      />
      {hint ? <NText variant="meta">{hint}</NText> : null}
    </View>
  );
}

/** Botón: `primary` con fondo menta y texto oscuro; `secondary` con contorno. */
export function NButton({
  label,
  onPress,
  variant = 'primary',
  busy = false,
  disabled = false,
  icon,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  busy?: boolean;
  disabled?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
  /** Para botones cuyo rótulo es un símbolo: «↑» no dice nada en voz alta. */
  accessibilityLabel?: string;
}) {
  const { fontScale } = useWindowDimensions();
  const primary = variant === 'primary';
  const tint = primary ? nocturne.text.onAccent : nocturne.accent.primary;
  return (
    <NPress
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={[styles.button, primary ? styles.primary : styles.secondary, (disabled || busy) && styles.dimmed]}>
      {busy ? <ActivityIndicator color={tint} /> : icon ? <Ionicons name={icon} size={Math.round(18 * fontScale)} color={tint} /> : null}
      <NText variant="bodyStrong" style={{ color: tint, textAlign: 'center', flexShrink: 1 }}>
        {label}
      </NText>
    </NPress>
  );
}

type Tone = 'info' | 'success' | 'error' | 'loading';

const TONE: Record<Exclude<Tone, 'loading'>, { icon: ComponentProps<typeof Ionicons>['name']; color: string }> = {
  info: { icon: 'information-circle-outline', color: nocturne.text.secondary },
  success: { icon: 'checkmark-circle-outline', color: nocturne.status.success },
  error: { icon: 'alert-circle-outline', color: nocturne.status.error },
};

/** Aviso de estado: icono y texto, nunca solo color. Se anuncia a lectores de pantalla. */
export function NNotice({ tone, children }: { tone: Tone; children: string }) {
  const { fontScale } = useWindowDimensions();
  const style = tone === 'loading' ? null : TONE[tone];
  return (
    <View
      style={[styles.notice, tone === 'error' && styles.noticeError]}
      accessible
      accessibilityLabel={children}
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion={tone === 'error' ? 'assertive' : 'polite'}>
      <View style={{ minHeight: 20 * fontScale, justifyContent: 'center' }}>
        {style ? (
          <Ionicons name={style.icon} size={Math.round(18 * fontScale)} color={style.color} />
        ) : (
          <ActivityIndicator color={nocturne.accent.primary} />
        )}
      </View>
      <NText variant="body" style={styles.noticeText}>
        {children}
      </NText>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space[1] },
  input: {
    ...nType.body,
    minHeight: TOUCH_TARGET,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderWidth: 1,
    borderColor: nocturne.line.control,
    borderRadius: radius.control,
    backgroundColor: nocturne.bg.surface,
    color: nocturne.text.primary,
  },
  button: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.full,
  },
  primary: { backgroundColor: nocturne.accent.primary },
  secondary: { borderWidth: 1, borderColor: nocturne.accent.primary },
  dimmed: { opacity: 0.6 },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
    padding: space[3],
    borderRadius: radius.control,
    backgroundColor: nocturne.bg.surface,
  },
  noticeError: { borderWidth: 1, borderColor: nocturne.status.error },
  noticeText: { flexShrink: 1 },
});
