import { Stack } from 'expo-router';

import { transparentStackBars } from '@/constants/navigation';

export function JournalSection() {
  return <Stack screenOptions={{ scrollEdgeEffects: transparentStackBars.scrollEdgeEffects, headerShown: false }} />;
}
