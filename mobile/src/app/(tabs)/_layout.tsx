import { Tabs } from 'expo-router/js-tabs';

import { GameTabBar } from '@/components/game-tab-bar';

export const unstable_settings = { anchor: 'index' };

export default function TabLayout() {
  return (
    <Tabs backBehavior="initialRoute" screenOptions={{ headerShown: false }}
      tabBar={props => <GameTabBar {...props} />}>
      <Tabs.Screen name="search" options={{ title: 'Search' }} />
      <Tabs.Screen name="index" options={{ title: 'Games' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
