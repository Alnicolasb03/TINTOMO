import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';

import { strings } from '@/i18n/es';
import { colors, fonts } from '@/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_ROUTES: readonly { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: strings.tabs.home, icon: 'moon-outline' },
  { name: 'explorar', title: strings.tabs.explore, icon: 'compass-outline' },
  { name: 'biblioteca', title: strings.tabs.library, icon: 'library-outline' },
  { name: 'comunidad', title: strings.tabs.community, icon: 'people-outline' },
  { name: 'perfil', title: strings.tabs.profile, icon: 'person-outline' },
];

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.yellow,
          tabBarInactiveTintColor: colors.paperMuted,
          tabBarStyle: { backgroundColor: colors.ink, borderTopColor: colors.rule },
          tabBarLabelStyle: { fontFamily: fonts.body, fontSize: 11 },
          sceneStyle: { backgroundColor: colors.ink },
        }}>
        {TAB_ROUTES.map(({ name, title, icon }) => (
          <Tabs.Screen
            key={name}
            name={name}
            options={{
              title,
              tabBarIcon: ({ color, size }) => (
                <Ionicons name={icon} color={String(color)} size={size} />
              ),
            }}
          />
        ))}
      </Tabs>
    </>
  );
}
