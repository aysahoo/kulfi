import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { useIconMorph } from '@/components/icons/motion';
import { PartnerAvatar } from '@/components/profile-avatar';
import { Streak } from '@/components/streak';
import { usePuzzleDay } from '@/hooks/use-crossword';
import { usePartnerPresence } from '@/hooks/use-partner-presence';
import { useTheme } from '@/hooks/use-theme';
import { playStreak } from '@/lib/play-streak';

function DailyStreak() {
  const { date } = usePuzzleDay();
  const [summary, setSummary] = useState<ReturnType<typeof playStreak> | null>(null);
  useFocusEffect(useCallback(() => {
    setSummary(playStreak(date));
  }, [date]));

  return summary === null ? null : <Streak summary={summary} scope="daily" />;
}

export function HomeStatus() {
  const colors = useTheme();
  const { online } = usePartnerPresence();
  const progress = useIconMorph(online === true);
  const dotColor = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], [colors.iconMuted, colors.presenceOnline]),
  }));
  const label = online === null ? 'Partner' : online ? 'Partner online' : 'Partner offline';

  return (
    <View style={styles.status}>
      <DailyStreak />
      <View accessible accessibilityLabel={label} accessibilityLiveRegion="polite">
        <PartnerAvatar size={36} />
        {online !== null && (
          <View pointerEvents="none" style={[styles.dotBacking, { backgroundColor: colors.background }]}>
            <Animated.View style={[styles.dot, dotColor]} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: 16, marginLeft: 'auto' },
  dotBacking: { position: 'absolute', bottom: 0, right: 0, padding: 2, borderRadius: 5.5 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});
