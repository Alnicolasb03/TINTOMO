import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { Tabs } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ComponentProps } from 'react';
import { StyleSheet } from 'react-native';

import { TabLabel } from '@/components/ui/tab-label';
import { strings } from '@/i18n/es';
import { DemoSessionProvider } from '@/state/demo-session';
import { fontAssets } from '@/theme/fonts';
import { useMetricsLog } from '@/theme/layout';
import { color } from '@/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_ROUTES: readonly { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: strings.tabs.home, icon: 'moon-outline' },
  { name: 'explorar', title: strings.tabs.explore, icon: 'compass-outline' },
  { name: 'biblioteca', title: strings.tabs.library, icon: 'library-outline' },
  { name: 'comunidad', title: strings.tabs.community, icon: 'people-outline' },
  { name: 'perfil', title: strings.tabs.profile, icon: 'person-outline' },
];

/**
 * Pantallas de detalle: conservan la barra de pestañas, pero no aparecen en ella.
 * No usar `href: null`: en esta versión de Expo Router oculta la ruta y redirige a la primera pestaña.
 */
const DETAIL_ROUTES: readonly string[] = [
  'obra/[id]',
  'usuario/[handle]',
  'lista/[id]',
  'coleccion/[handle]',
  'editar-perfil',
];

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // Si una fuente falla, la app sigue con la del sistema: nunca se queda en blanco.
  const ready = fontsLoaded || fontError !== null;
  useMetricsLog();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  return (
    <DemoSessionProvider>
      <StatusBar style="light" />
      <Tabs
        backBehavior="history"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: color.accent.primary,
          tabBarInactiveTintColor: color.text.secondary,
          tabBarStyle: { backgroundColor: color.bg.base, borderTopColor: color.line.subtle },
          tabBarLabel: ({ color, children }) => <TabLabel color={String(color)}>{children}</TabLabel>,
          sceneStyle: { backgroundColor: color.bg.base },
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
        {DETAIL_ROUTES.map((name) => (
          <Tabs.Screen key={name} name={name} options={{ tabBarItemStyle: styles.hiddenTab }} />
        ))}
      </Tabs>
    </DemoSessionProvider>
  );
}

const styles = StyleSheet.create({ hiddenTab: { display: 'none' } });
