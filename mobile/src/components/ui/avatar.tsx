import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { strings } from '@/i18n/es';
import { colors, type InkName } from '@/theme/tokens';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

/** Avatar generado. La fotografía llegará con las cuentas reales. */
export function Avatar({ name, ink, size = 40 }: { name: string; ink: InkName; size?: number }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={strings.profile.avatarOf(name)}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors[ink] },
      ]}>
      <AppText variant="title" style={{ color: colors.ink, fontSize: size * 0.38, lineHeight: size * 0.5 }}>
        {initials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
});
