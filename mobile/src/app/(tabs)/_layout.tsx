import { Tabs } from 'expo-router/js-tabs';
import { useState } from 'react';

import { GameTabBar } from '@/components/game-tab-bar';
import { PartnerPresenceContext } from '@/hooks/use-partner-presence';

export const unstable_settings = { anchor: 'index' };

export default function TabLayout() {
  const [previewOnline, setPreviewOnline] = useState(true);
  return (
    <PartnerPresenceContext value={{ online: __DEV__ ? previewOnline : null, setPreviewOnline }}>
      <Tabs backBehavior="initialRoute" screenOptions={{ headerShown: false }}
        tabBar={props => <GameTabBar {...props} />}>
        <Tabs.Screen name="index" options={{ title: 'Games' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      </Tabs>
    </PartnerPresenceContext>
  );
}
