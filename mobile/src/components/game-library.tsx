import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { HomeStatus } from '@/components/home-status';
import { GamePoster } from '@/components/game-poster';
import { TabScreen, tabStyles } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { games } from '@/constants/games';

export function GameLibrary() {
  const reduced = useReducedMotion();
  return (
    <TabScreen title="Games" status={<HomeStatus />}>
      <Animated.View entering={reduced ? undefined : FadeInDown.duration(260)} style={styles.home}>
        {[true, false].map(daily => (
          <View key={String(daily)} style={styles.section}>
            <ThemedText type="pageTitle" accessibilityRole="header">{daily ? 'Daily games' : 'Head to head'}</ThemedText>
            <View style={[tabStyles.grid, styles.grid]}>
              {games.filter(game => game.daily === daily).map(game => (
                <Pressable key={game.route} accessibilityRole="button" accessibilityLabel={game.title}
                  accessibilityHint={daily ? 'Opens today’s puzzle' : 'Opens your match'}
                  onPress={() => router.push(game.route)}
                  style={({ pressed }) => [tabStyles.tile, pressed && !reduced && styles.pressed]}>
                  <GamePoster title={game.name} kind={game.poster} />
                </Pressable>
              ))}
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
  pressed: { transform: [{ translateY: 3 }, { scale: 0.985 }] },
});
