import { Tabs } from 'expo-router/js-tabs';

import { JournalTabBar } from '@/components/journal-tab-bar';

export function JournalTabs() {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <JournalTabBar {...props} />}>
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="(games)" options={{ title: 'Games' }} />
      <Tabs.Screen name="collections" options={{ title: 'Collections' }} />
    </Tabs>
  );
}
