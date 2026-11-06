import { Image, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/i18n/es';
import { color, fontFamily, type InkName } from '@/theme/tokens';
import { artFor } from '@/visual/art';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

interface AvatarProps {
  name: string;
  ink: InkName;
  /** Permite resolver una imagen aprobada del manifiesto. */
  userId?: string;
  size?: number;
}

/**
 * Imagen aprobada o, si no hay, iniciales. Las iniciales son un dibujo que escala con
 * el círculo: el nombre real siempre va al lado y en la etiqueta accesible.
 */
export function Avatar({ name, ink, userId, size = 40 }: AvatarProps) {
  const art = userId ? artFor('avatar', userId) : null;
  if (art) {
    return (
      <Image
        source={art.source}
        accessible
        accessibilityRole="image"
        accessibilityLabel={strings.profile.avatarOf(name)}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={strings.profile.avatarOf(name)}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color.ink[ink] },
      ]}>
      <Text
        allowFontScaling={false}
        style={[styles.initials, { fontSize: size * 0.38, lineHeight: size * 0.5 }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fontFamily.serifSemiBold, color: color.text.onAccent },
});
