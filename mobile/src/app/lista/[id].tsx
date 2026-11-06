import { useLocalSearchParams } from 'expo-router';

import { PersonLine, VisibilityTag } from '@/components/community/social-cards';
import { Screen } from '@/components/screen';
import { EmptyState } from '@/components/ui/primitives';
import { WorkRow } from '@/components/work-row';
import { byId } from '@/domain/catalog';
import { canView } from '@/domain/visibility';
import { strings } from '@/i18n/es';
import { useDemoSession } from '@/state/demo-session';

export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, viewerId } = useDemoSession();
  const list = data.lists.find((item) => item.id === id);
  const owner = data.profiles.find((item) => item.id === list?.ownerId);

  // Un enlace directo no puede saltarse la visibilidad.
  if (!list || !owner || !canView(viewerId, list.ownerId, list.visibility)) {
    return (
      <Screen back>
        <EmptyState text={strings.list.unavailable} />
      </Screen>
    );
  }

  const works = byId(data.works);

  return (
    <Screen back title={list.title} intro={list.description}>
      <PersonLine profile={owner} />
      <VisibilityTag visibility={list.visibility} />
      {list.workIds.map((workId) => {
        const work = works.get(workId);
        return work ? <WorkRow key={workId} work={work} /> : null;
      })}
    </Screen>
  );
}
