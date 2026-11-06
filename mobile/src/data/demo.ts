import { demoEditions, demoWorks } from '@/data/demo-catalog';
import { demoCopies, demoReadingLogs, demoWishlist } from '@/data/demo-library';
import {
  DEMO_VIEWER_ID,
  demoActivity,
  demoFollows,
  demoLists,
  demoProfiles,
  demoReviews,
} from '@/data/demo-social';
import type { SocialSource } from '@/domain/social';

/** Todo este contenido es inventado: obras, autorías y lectores no existen. */
export const IS_DEMO_DATA = true;

export { DEMO_VIEWER_ID };

/**
 * Único punto de entrada de los datos ficticios. Un servicio real debe entregar esta misma
 * forma (`SocialSource`); las pantallas no importan los datos directamente.
 */
export const demoDataset: SocialSource = {
  works: demoWorks,
  editions: demoEditions,
  readingLogs: demoReadingLogs,
  copies: demoCopies,
  wishlist: demoWishlist,
  profiles: demoProfiles,
  follows: demoFollows,
  reviews: demoReviews,
  lists: demoLists,
  activity: demoActivity,
};
