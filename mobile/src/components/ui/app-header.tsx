import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { strings } from '@/i18n/es';
import { border, color, fontFamily, radius, space, TOUCH_TARGET } from '@/theme/tokens';

/** Cabecera compacta: marca y aviso de demo en una línea. */
export function AppHeader() {
  return (
    <View style={styles.header}>
      <AppText variant="sectionTitle" accessibilityRole="header" style={styles.brand}>
        {strings.brand}
      </AppText>
      <View style={styles.demo} accessible accessibilityLabel={strings.demo}>
        <AppText variant="label">{strings.demoShort}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space[3],
  },
  brand: { fontFamily: fontFamily.serifSemiBold, letterSpacing: 2.4 },
  demo: {
    paddingHorizontal: space[2],
    borderWidth: border.thin,
    borderColor: color.line.control,
    borderRadius: radius.full,
  },
});
