import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { strings } from '@/i18n/es';
import { color, space } from '@/theme/tokens';

export function DemoBanner() {
  return (
    <View style={styles.banner}>
      <AppText variant="label">{strings.demo}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderLeftWidth: 3,
    borderLeftColor: color.line.control,
    paddingLeft: space[2],
  },
});
