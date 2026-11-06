import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { demoOwnedCopies, demoReadings } from '@/data/demo';
import { strings } from '@/i18n/es';
import { spacing } from '@/theme/tokens';

export default function ProfileScreen() {
  const stats = [
    { label: strings.profile.readCount, value: demoReadings.length },
    { label: strings.profile.ownedCount, value: demoOwnedCopies.length },
    { label: strings.profile.listCount, value: 0 },
  ];

  return (
    <Screen title={strings.profile.title} intro={strings.profile.note}>
      <View style={styles.stats}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.stat}>
            <AppText variant="display">{stat.value}</AppText>
            <AppText variant="label">{stat.label}</AppText>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: spacing.lg },
  stat: { gap: spacing.xs },
});
