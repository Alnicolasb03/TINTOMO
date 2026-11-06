import { ProfileView } from '@/components/profile/profile-view';
import { Screen } from '@/components/screen';
import { useDemoSession } from '@/state/demo-session';

export default function ProfileScreen() {
  const { viewer } = useDemoSession();

  return (
    <Screen>
      <ProfileView profile={viewer} />
    </Screen>
  );
}
