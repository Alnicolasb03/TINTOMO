import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider } from '@/state/auth';
import { DemoSessionProvider } from '@/state/demo-session';
import { MyCollectionProvider } from '@/state/my-collection';
import { MyProfileProvider } from '@/state/my-profile';
import { MyReadingsProvider } from '@/state/my-readings';
import { fontAssets } from '@/theme/fonts';
import { useMetricsLog } from '@/theme/layout';
import { color } from '@/theme/tokens';

/** Un enlace directo a una ficha deja debajo las pestañas, para que Volver tenga destino. */
export const unstable_settings = { anchor: '(tabs)' };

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
    <AuthProvider>
      <MyReadingsProvider>
        <MyCollectionProvider>
          <MyProfileProvider>
            <DemoSessionProvider>
              <StatusBar style="light" />
              {/* Fichas de detalle a pantalla completa, sin barra inferior: obra, lista, perfil ajeno, colección y edición. */}
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg.base } }}>
                <Stack.Screen name="(tabs)" />
              </Stack>
            </DemoSessionProvider>
          </MyProfileProvider>
        </MyCollectionProvider>
      </MyReadingsProvider>
    </AuthProvider>
  );
}
