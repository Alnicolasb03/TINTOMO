import { useLocalSearchParams } from 'expo-router';

import { ProfileView } from '@/components/profile/profile-view';
import { Screen } from '@/components/screen';
import { EmptyState } from '@/components/ui/primitives';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';

export default function UserProfileScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const { data } = useDemoSession();
  const profile = data.profiles.find((item) => item.handle === handle);

  return (
    <Screen back>
      {profile ? <ProfileView profile={profile} /> : <EmptyState text={strings.profile.notFound} />}
    </Screen>
  );
}
