import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { MiliyoLogo } from '@/components/comimi/logo';
import { HomeStatus } from '@/components/home-status';
import { GamePoster } from '@/components/game-poster';
import { TabScreen, tabStyles } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { games } from '@/constants/games';
import { Icon } from '@/components/icons';
import { usePuzzleDay } from '@/hooks/use-crossword';
import { useTheme } from '@/hooks/use-theme';
import { dailyIndex } from '@/lib/crossword/daily';
import { load } from '@/lib/crossword/storage';
import { ended, restoreRelay, words } from '@/lib/relay/engine';
import { relayStorage } from '@/lib/relay/storage';

export function GameLibrary() {
  const colors = useTheme();
  const { date } = usePuzzleDay();
  const [completed, setCompleted] = useState({ crossword: false, relay: false });
  useFocusEffect(useCallback(() => {
    const relay = restoreRelay(date, dailyIndex(date, words.length), relayStorage.load());
    setCompleted({ crossword: load()?.lastWin === date, relay: ended(relay.guesses, relay.answer) });
  }, [date]));

  const reduced = useReducedMotion();
  return (
    <TabScreen title="Games" artwork={<MiliyoLogo />} status={<HomeStatus />}>
      <Animated.View entering={reduced ? undefined : FadeInDown.duration(260)} style={styles.home}>
        {[true, false].map(daily => (
          <View key={String(daily)} style={styles.section}>
            <ThemedText type="pageTitle" accessibilityRole="header">{daily ? 'Daily games' : 'Head to head'}</ThemedText>
            <View style={[tabStyles.grid, styles.grid]}>
              {games.filter(game => game.daily === daily).map(game => {
                const done = game.daily && completed[game.poster];
                return (
                  <Pressable key={game.route} accessibilityRole="button" accessibilityLabel={done ? `${game.title}, completed today` : game.title}
                    accessibilityHint={done ? 'Opens today’s result' : daily ? 'Opens today’s puzzle' : 'Opens your match'}
                    onPress={() => router.push(game.route)}
                    style={({ pressed }) => [tabStyles.tile, pressed && !reduced && styles.pressed]}>
                    <GamePoster title={game.name} kind={game.poster} />
                    {done && (
                      <View pointerEvents="none" style={[styles.check, { backgroundColor: colors.completedPuzzle, borderColor: colors.onButton }]}>
                        <Icon name="check" color={colors.onButton} size={18} strokeWidth={3} />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </Animated.View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  home: { gap: 24 },
  section: { gap: 12 },
  grid: { rowGap: 12 },
  check: {
    position: 'absolute', top: 10, right: 16, width: 24, height: 24, borderWidth: 2,
    borderRadius: 12, alignItems: 'center', justifyContent: 'center',
  },
  pressed: { transform: [{ translateY: 3 }, { scale: 0.985 }] },
});
