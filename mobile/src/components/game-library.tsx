import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { NavigationRow } from '@/components/app-settings';
import { GamePoster } from '@/components/game-poster';
import { TabScreen, tabStyles } from '@/components/tab-screen';
import { ThemedText, useRoundedFont } from '@/components/themed-text';
import { games } from '@/constants/games';
import { Colors, Spacing } from '@/constants/theme';

export function GameLibrary({ searching = false }: { searching?: boolean }) {
  const [search, setSearch] = useState('');
  const inputFont = useRoundedFont(700);
  const [focused, setFocused] = useState(false);
  const query = search.trim().toLowerCase().replace(/\band\b/g, '&');
  const matches = games.filter(game =>
    [game.title, game.keywords, game.detail].some(text => text.toLowerCase().includes(query)));

  return (
    <TabScreen title={searching ? 'Search' : 'Games'} action={searching ? 'close' : 'search'}
      label={searching ? 'Close search' : 'Search games'}
      onPress={() => searching ? router.navigate('/') : router.navigate('/search')}>
      {searching && (
        <TextInput autoFocus placeholder="Search games" accessibilityLabel="Search games" autoCorrect={false}
          clearButtonMode="while-editing" value={search} onChangeText={setSearch} placeholderTextColor={Colors.textSecondary} selectionColor={Colors.sky}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={[styles.search, inputFont, focused && styles.focused]} />
      )}
      <Animated.View entering={FadeInDown.duration(260)} style={[tabStyles.results, !searching && tabStyles.grid]}>
        {matches.length ? matches.map(game => {
          const hint = game.daily ? 'Opens today’s puzzle' : 'Opens your match';
          const open = () => router.push(game.route);
          return searching ? (
            <NavigationRow key={game.route} icon={game.icon} title={game.title} detail={game.detail}
              accessibilityHint={hint} onPress={open} />
          ) : (
            <Pressable key={game.route} accessibilityRole="button" accessibilityLabel={game.title} accessibilityHint={hint}
              onPress={open} style={({ pressed }) => [tabStyles.tile, pressed && styles.pressed]}>
              <GamePoster title={game.name} kind={game.poster} />
            </Pressable>
          );
        }) : (
          <ThemedText themeColor="textSecondary">No matching games. Try “word”.</ThemedText>
        )}
      </Animated.View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  search: { color: Colors.text, minHeight: 54, borderRadius: 16, borderWidth: 2, borderColor: Colors.border, paddingHorizontal: Spacing.three, fontSize: 16, backgroundColor: Colors.backgroundElement },
  focused: { borderColor: Colors.sky, backgroundColor: Colors.backgroundSelected },
  pressed: { transform: [{ translateY: 3 }, { scale: 0.985 }] },
});
