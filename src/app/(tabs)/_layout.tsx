import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import FloatingTabBar from '@/components/FloatingTabBar';
import type { IconName } from '@/components/ui';
import { usePetGuard } from '@/context/PetGuardContext';
import { useTheme } from '@/theme';

const icon = (outline: IconName, filled: IconName) =>
  function TabBarIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused ? filled : outline} size={size} color={color as string} />;
  };

export default function TabsLayout() {
  const { colors } = useTheme();
  const { unreadCount } = usePetGuard();
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('paw-outline', 'paw') }} />
      <Tabs.Screen name="map" options={{ title: 'Map', tabBarIcon: icon('navigate-outline', 'navigate') }} />
      <Tabs.Screen name="health" options={{ title: 'Health', tabBarIcon: icon('pulse-outline', 'pulse') }} />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarIcon: icon('notifications-outline', 'notifications'),
          tabBarBadge: unreadCount > 0 ? (unreadCount > 9 ? '9+' : unreadCount) : undefined,
        }}
      />
      <Tabs.Screen name="settings" options={{ title: 'Profile', tabBarIcon: icon('person-circle-outline', 'person-circle') }} />
    </Tabs>
  );
}
