import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StreakFlame } from '@/components/icons/streak-flame';
import { ThemedText } from '@/components/themed-text';
import type { StreakSummary } from '@/lib/crossword/daily';
import { gameStorage } from '@/lib/game-storage';
import { selectedFlame } from '@/lib/streak-rewards';

const headerStatusSize = 32;

const preferences = {
  daily: gameStorage<string>('kulfi-daily-flame-v1'),
  crossword: gameStorage<string>('kulfi-crossword-flame-v1'),
};

type Props = { summary: StreakSummary; scope: 'daily' | 'crossword' };

export function Streak({ summary: { days, best }, scope }: Props) {
  // Honor previously selected colors without exposing a picker.
  const [preference] = useState(() => preferences[scope].load());
  const daily = scope === 'daily';
  const label = daily ? `${days}-day streak` : `${days}-day Mini Crossword streak`;

  return (
    <View accessible accessibilityLabel={label} style={styles.row}>
      <StreakFlame size={daily ? headerStatusSize : 26} flame={selectedFlame(best, preference)} />
      <ThemedText themeColor="streakText" style={[styles.count, daily && styles.dailyCount]}>{days}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dailyCount: { fontSize: 22, lineHeight: headerStatusSize },
  count: { fontSize: 20, lineHeight: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
});
