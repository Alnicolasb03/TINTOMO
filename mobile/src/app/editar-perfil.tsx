import { StyleSheet, Switch, TextInput, View } from 'react-native';

import { VisibilityPicker } from '@/components/community/social-cards';
import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Avatar } from '@/components/ui/avatar';
import { IconButton } from '@/components/ui/primitives';
import {
  addFavorite,
  favoriteWorks,
  MAX_FAVORITES,
  moveFavorite,
  removeFavorite,
} from '@/domain/social';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';
import { PressArea } from '@/components/ui/press-area';
import { color, radius, space, TOUCH_TARGET, type InkName } from '@/theme/tokens';

const INKS: readonly InkName[] = ['yellow', 'cyan', 'magenta'];
const text = strings.editProfile;

export default function EditProfileScreen() {
  const { data, viewer, updateProfile } = useDemoSession();
  const favorites = favoriteWorks(data, viewer);
  const ids = viewer.favoriteWorkIds;
  const candidates = data.works.filter((work) => !ids.includes(work.id));

  return (
    <Screen back title={text.title} intro={strings.common.sessionOnly}>
      <View style={styles.avatarRow}>
        <Avatar name={viewer.displayName} ink={viewer.ink} userId={viewer.id} size={64} />
        <View style={styles.inks} accessibilityRole="radiogroup" accessibilityLabel={text.avatar}>
          {INKS.map((ink) => (
            <PressArea
              key={ink}
              accessibilityRole="radio"
              accessibilityLabel={text.ink[ink]}
              accessibilityState={{ checked: viewer.ink === ink }}
              onPress={() => updateProfile({ ink })}
              style={styles.inkTarget}>
              <View
                style={[
                  styles.ink,
                  { backgroundColor: color.ink[ink] },
                  viewer.ink === ink && styles.inkSelected,
                ]}
              />
            </PressArea>
          ))}
        </View>
      </View>
      <AppText variant="meta">{text.photoNote}</AppText>

      <View style={styles.field}>
        <AppText variant="label">{text.name}</AppText>
        <TextInput
          accessibilityLabel={text.name}
          value={viewer.displayName}
          onChangeText={(displayName) => updateProfile({ displayName })}
          maxLength={40}
          style={styles.input}
          placeholderTextColor={color.text.secondary}
        />
      </View>

      <View style={styles.field}>
        <AppText variant="label">{text.handle}</AppText>
        <AppText>@{viewer.handle}</AppText>
        <AppText variant="meta">{text.handleNote}</AppText>
      </View>

      <View style={styles.field}>
        <AppText variant="label">{text.bio}</AppText>
        <TextInput
          accessibilityLabel={text.bio}
          value={viewer.bio}
          onChangeText={(bio) => updateProfile({ bio })}
          maxLength={200}
          multiline
          style={[styles.input, styles.bio]}
          placeholderTextColor={color.text.secondary}
        />
      </View>

      <View style={styles.switchRow}>
        <AppText>{text.header}</AppText>
        <Switch
          accessibilityLabel={text.header}
          value={viewer.showHeader}
          onValueChange={(showHeader) => updateProfile({ showHeader })}
          trackColor={{ true: color.accent.primary, false: color.line.control }}
          thumbColor={color.text.primary}
        />
      </View>

      <View style={styles.field}>
        <AppText variant="label">{text.collection}</AppText>
        <VisibilityPicker
          subject={text.collection}
          value={viewer.collectionVisibility}
          onChange={(collectionVisibility) => updateProfile({ collectionVisibility })}
        />
        <AppText variant="meta">{strings.visibility.followersLater}</AppText>
      </View>

      <Section title={text.favorites}>
        <AppText variant="meta">{text.favoritesCount(ids.length, MAX_FAVORITES)}</AppText>
        {favorites.map((work, index) => (
          <View key={work.id} style={styles.favorite}>
            <AppText variant="label" style={styles.rank}>
              {index + 1}
            </AppText>
            <AppText numberOfLines={2} style={styles.favoriteTitle}>
              {work.title}
            </AppText>
            <IconButton
              icon="arrow-up"
              label={text.moveUp(work.title)}
              disabled={index === 0}
              onPress={() => updateProfile({ favoriteWorkIds: moveFavorite(ids, index, -1) })}
            />
            <IconButton
              icon="arrow-down"
              label={text.moveDown(work.title)}
              disabled={index === favorites.length - 1}
              onPress={() => updateProfile({ favoriteWorkIds: moveFavorite(ids, index, 1) })}
            />
            <IconButton
              icon="close"
              label={text.remove(work.title)}
              onPress={() => updateProfile({ favoriteWorkIds: removeFavorite(ids, work.id) })}
            />
          </View>
        ))}
        {ids.length < MAX_FAVORITES ? (
          <View style={styles.field}>
            <AppText variant="label">{text.addFavorite}</AppText>
            {candidates.map((work) => (
              <PressArea
                key={work.id}
                accessibilityRole="button"
                accessibilityLabel={text.add(work.title)}
                onPress={() => updateProfile({ favoriteWorkIds: addFavorite(ids, work.id) })}
                style={styles.candidate}>
                <AppText numberOfLines={1}>{work.title}</AppText>
              </PressArea>
            ))}
          </View>
        ) : null}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  inks: { flexDirection: 'row' },
  inkTarget: { width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  ink: { width: 28, height: 28, borderRadius: 14 },
  inkSelected: { borderWidth: 3, borderColor: color.text.primary },
  field: { gap: space[2] },
  input: {
    minHeight: TOUCH_TARGET,
    paddingHorizontal: space[4],
    color: color.text.primary,
    backgroundColor: color.bg.surface,
    borderWidth: 1,
    borderColor: color.line.control,
    borderRadius: radius.control,
  },
  bio: { minHeight: 96, paddingVertical: space[2], textAlignVertical: 'top' },
  switchRow: {
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  favorite: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  rank: { width: 16, color: color.accent.primary },
  favoriteTitle: { flex: 1 },
  candidate: {
    minHeight: TOUCH_TARGET,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: color.line.subtle,
  },
});
