import { router, useScrollToTop } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GamePoster } from '@/components/game-poster';
import { Icon } from '@/components/icons';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText, useRoundedFont } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

const games = [
  { title: 'Mini Crossword', name: 'Crossword', route: '/play/crossword', poster: 'crossword', icon: 'crossword',
    detail: 'Take turns solving today’s puzzle on one phone.' },
  { title: 'Word Relay', name: 'Word Relay', route: '/play/relay', poster: 'relay', icon: 'textFormat',
    detail: 'Guess two linked five-letter words together.' },
  { title: 'Dots & Boxes', name: 'Dots & Boxes', route: '/play/boxes', poster: 'boxes', icon: 'boxes',
    detail: 'Connect dots and claim more boxes than your partner.' },
] as const;

export function GameLibrary({ searching = false }: { searching?: boolean }) {
  const { height } = useWindowDimensions();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const [search, setSearch] = useState('');
  const inputFont = useRoundedFont(700);
  const [focused, setFocused] = useState(false);
  const query = search.trim().toLowerCase().replace(/\band\b/g, '&');
  const matches = games.filter(game => [game.title, game.poster === 'boxes' ? 'dots boxes' : 'Daily puzzle', game.detail].some(text => text.toLowerCase().includes(query)));

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill}>
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.list, height < 720 && styles.compact]}>
        <View style={styles.actions}>
          <ThemedText accessibilityRole="header" style={styles.title}>
            {searching ? 'Search' : 'Games'}
          </ThemedText>
          <RaisedButton compact secondary label={searching ? 'Close search' : 'Search games'}
            onPress={() => searching ? router.navigate('/') : router.navigate('/search')}>
            <Icon name={searching ? 'close' : 'search'} color={Colors.accent} strokeWidth={2.4} />
          </RaisedButton>
        </View>
        {searching && (
          <TextInput autoFocus placeholder="Search games" accessibilityLabel="Search games" autoCorrect={false}
            clearButtonMode="while-editing" value={search} onChangeText={setSearch} placeholderTextColor={Colors.textSecondary} selectionColor={Colors.sky}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            style={[styles.search, inputFont, focused && styles.focused]} />
        )}
        <Animated.View entering={FadeInDown.duration(260)} style={[styles.results, !searching && styles.grid]}>
          {matches.length ? matches.map(game => (
            <Pressable key={game.route} accessibilityRole="button" accessibilityLabel={game.title} accessibilityHint={game.poster === 'boxes' ? 'Opens your match' : 'Opens today’s puzzle'}
              onPress={() => router.push(game.route)}
              style={({ pressed }) => [searching ? styles.row : styles.tile, pressed && styles.pressed]}>
              {searching ? (
                <>
                  <View style={styles.puzzle}><Icon name={game.icon} size={48} color={Colors.accent} /></View>
                  <View style={styles.copy}>
                    <ThemedText style={styles.name}>{game.title}</ThemedText>
                    <ThemedText type="small" style={styles.detail}>{game.detail}</ThemedText>
                  </View>
                  <View style={styles.arrow}><Icon name="chevron" size={20} color={Colors.text} /></View>
                </>
              ) : <GamePoster title={game.name} kind={game.poster} />}
            </Pressable>
          )) : (
            <ThemedText themeColor="textSecondary">No matching games. Try “word”.</ThemedText>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 20, gap: 18 },
  compact: { gap: 10, paddingVertical: 12 },
  actions: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'space-between' },
  title: { flexShrink: 1, fontSize: 34, lineHeight: 40, fontWeight: '900', letterSpacing: -0.8 },
  search: { color: Colors.text, minHeight: 54, borderRadius: 16, borderWidth: 2, borderColor: Colors.border, paddingHorizontal: Spacing.three, fontSize: 16, backgroundColor: Colors.backgroundElement },
  focused: { borderColor: Colors.sky, backgroundColor: Colors.backgroundSelected },
  pressed: { transform: [{ translateY: 3 }, { scale: 0.985 }] },
  results: { marginTop: 6, rowGap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  tile: { width: '50%', paddingHorizontal: 6 },
  row: { backgroundColor: Colors.backgroundSelected, borderWidth: 2, borderColor: '#A3DEFA', borderBottomWidth: 5, alignItems: 'center', borderRadius: 24, gap: 10, flexDirection: 'row', padding: 10, paddingRight: 16 },
  puzzle: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 3 },
  name: { fontSize: 19, lineHeight: 24, fontWeight: '800', letterSpacing: -0.4 },
  detail: { color: Colors.textSecondary },
  arrow: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#FFFFFFB3', alignItems: 'center', justifyContent: 'center' },
});
