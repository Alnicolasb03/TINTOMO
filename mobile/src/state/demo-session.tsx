import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { DEMO_VIEWER_ID, demoDataset } from '@/data/demo';
import { isFollowing, type SocialSource, type UserProfile } from '@/domain/social';
import type { Visibility } from '@/domain/visibility';

export type ProfilePatch = Partial<
  Pick<UserProfile, 'displayName' | 'bio' | 'ink' | 'showHeader' | 'favoriteWorkIds' | 'collectionVisibility'>
>;

interface DemoSession {
  data: SocialSource;
  viewerId: string;
  viewer: UserProfile;
  toggleFollow: (userId: string) => void;
  setReviewVisibility: (reviewId: string, visibility: Visibility) => void;
  setListVisibility: (listId: string, visibility: Visibility) => void;
  updateProfile: (patch: ProfilePatch) => void;
}

const SessionContext = createContext<DemoSession | null>(null);

/**
 * Estado en memoria de la demo. No persiste: al cerrar la app se pierde.
 * Solo modifica contenido de quien mira, igual que haría un servicio real.
 */
export function DemoSessionProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SocialSource>(demoDataset);

  const session = useMemo<DemoSession>(() => {
    const viewer = data.profiles.find((profile) => profile.id === DEMO_VIEWER_ID);
    if (!viewer) throw new Error('Falta el perfil de demostración');
    return {
      data,
      viewerId: DEMO_VIEWER_ID,
      viewer,
      toggleFollow: (userId) =>
        setData((current) => ({
          ...current,
          follows: isFollowing(current, DEMO_VIEWER_ID, userId)
            ? current.follows.filter(
                (item) => !(item.followerId === DEMO_VIEWER_ID && item.followeeId === userId),
              )
            : [...current.follows, { followerId: DEMO_VIEWER_ID, followeeId: userId }],
        })),
      setReviewVisibility: (reviewId, visibility) =>
        setData((current) => ({
          ...current,
          reviews: current.reviews.map((review) =>
            review.id === reviewId && review.authorId === DEMO_VIEWER_ID ? { ...review, visibility } : review,
          ),
        })),
      setListVisibility: (listId, visibility) =>
        setData((current) => ({
          ...current,
          lists: current.lists.map((list) =>
            list.id === listId && list.ownerId === DEMO_VIEWER_ID ? { ...list, visibility } : list,
          ),
        })),
      updateProfile: (patch) =>
        setData((current) => ({
          ...current,
          profiles: current.profiles.map((profile) =>
            profile.id === DEMO_VIEWER_ID ? { ...profile, ...patch } : profile,
          ),
        })),
    };
  }, [data]);

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useDemoSession(): DemoSession {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useDemoSession necesita DemoSessionProvider');
  return session;
}
