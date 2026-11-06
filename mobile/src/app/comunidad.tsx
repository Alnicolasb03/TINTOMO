import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { demoActivity, demoWorks } from '@/data/demo';
import { worksById } from '@/domain/library';
import { strings } from '@/i18n/es';
import { colors, spacing } from '@/theme/tokens';

export default function CommunityScreen() {
  const works = worksById(demoWorks);

  return (
    <Screen title={strings.community.title} intro={strings.community.intro}>
      {demoActivity.map((item) => (
        <View key={item.id} style={styles.item}>
          <AppText variant="label">{item.reader}</AppText>
          <AppText>
            {item.action} <AppText variant="title">{works.get(item.workId)?.title}</AppText>
          </AppText>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: spacing.xs,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.rule,
  },
});
