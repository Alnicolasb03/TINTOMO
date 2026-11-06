import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { strings } from '@/i18n/es';
import { colors, spacing } from '@/theme/tokens';

export function DemoBanner() {
  return (
    <View style={styles.banner}>
      <AppText variant="label" style={styles.text}>
        {strings.demo}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderLeftWidth: 3,
    borderLeftColor: colors.yellow,
    paddingLeft: spacing.sm,
  },
  text: { color: colors.yellow },
});
