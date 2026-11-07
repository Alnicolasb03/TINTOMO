import { Tabs } from 'expo-router';

import { AdaptiveTabBar } from '@/components/navigation/adaptive-tab-bar';
import { TAB_ITEMS } from '@/components/navigation/tab-items';
import { color } from '@/theme/tokens';

/**
 * Las cinco pestañas. Las fichas de detalle viven en la `Stack` raíz, encima de
 * este grupo: al volver, cada pestaña conserva su estado y su desplazamiento.
 */
export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <AdaptiveTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg.base } }}>
      {TAB_ITEMS.map(({ name, label }) => (
        <Tabs.Screen key={name} name={name} options={{ title: label }} />
      ))}
    </Tabs>
  );
}
