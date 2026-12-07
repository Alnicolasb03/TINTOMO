import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { strings } from '@/i18n/es';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface TabItem {
  /** Nombre del archivo de ruta dentro de `app/(tabs)`. */
  name: string;
  label: string;
  icon: IconName;
  iconActive: IconName;
}

/** Los cinco destinos de la barra, en orden. Los detalles nunca se listan aquí. */
export const TAB_ITEMS: readonly TabItem[] = [
  { name: 'index', label: strings.tabs.home, icon: 'moon-outline', iconActive: 'moon' },
  { name: 'explorar', label: strings.tabs.explore, icon: 'compass-outline', iconActive: 'compass' },
  { name: 'biblioteca', label: strings.tabs.library, icon: 'library-outline', iconActive: 'library' },
  { name: 'comunidad', label: strings.tabs.community, icon: 'people-outline', iconActive: 'people' },
  { name: 'perfil', label: strings.tabs.profile, icon: 'person-outline', iconActive: 'person' },
];

export function tabItemFor(routeName: string): TabItem | undefined {
  return TAB_ITEMS.find((item) => item.name === routeName);
}
