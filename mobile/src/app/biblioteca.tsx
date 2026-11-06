import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { WorkRow } from '@/components/work-row';
import { demoOwnedCopies, demoReadings, demoWorks } from '@/data/demo';
import { worksById } from '@/domain/library';
import { strings } from '@/i18n/es';
import { colors, spacing } from '@/theme/tokens';

type LibraryView = 'read' | 'owned';

const VIEWS: readonly LibraryView[] = ['read', 'owned'];

export default function LibraryScreen() {
  const [view, setView] = useState<LibraryView>('read');
  const works = worksById(demoWorks);

  const rows =
    view === 'read'
      ? demoReadings.map((entry) => ({
          work: works.get(entry.workId),
          detail: strings.readingStatus[entry.status],
        }))
      : demoOwnedCopies.map((copy) => ({
          work: works.get(copy.workId),
          detail: copy.editionLabel,
        }));

  return (
    <Screen
      title={strings.library.title}
      intro={view === 'read' ? strings.library.readHint : strings.library.ownedHint}>
      <View style={styles.switcher} accessibilityRole="tablist">
        {VIEWS.map((option) => {
          const selected = option === view;
          return (
            <Pressable
              key={option}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setView(option)}
              style={[styles.option, selected && styles.optionSelected]}>
              <AppText variant="body" style={selected ? styles.selectedText : undefined}>
                {strings.library[option]}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {rows.map(({ work, detail }) =>
        work ? <WorkRow key={work.id} work={work} detail={detail} /> : null,
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  switcher: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.rule },
  option: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
    paddingHorizontal: spacing.sm,
  },
  optionSelected: { borderBottomColor: colors.yellow },
  selectedText: { color: colors.yellow },
});
