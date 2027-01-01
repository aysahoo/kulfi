import { router } from 'expo-router';
import { useBottomTabBarHeight } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsRow } from '@/components/app-settings';
import { IconButton } from '@/components/icons/icon-button';
import { JournalTextInput } from '@/components/journal-text-input';
import { ProfileButton } from '@/components/profile-button';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { todayISO } from '@/lib/format';
import { games, questionFor } from '@/lib/games';

const icons = { choices: 'star', guesses: 'partner', stories: 'heart' } as const;

export default function Games() {
  const bottom = useBottomTabBarHeight();
  const [search, setSearch] = useState<string | null>(null);
  const query = search?.trim().toLowerCase();
  const showCrossword = !query || 'mini crossword'.includes(query);
  const results = (Object.keys(games) as (keyof typeof games)[]).filter(id =>
    !query || games[id].title.toLowerCase().includes(query));
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.list, { paddingBottom: bottom + Spacing.four }]}>
        <View style={styles.actions}>
          <ProfileButton />
          <IconButton name={search === null ? 'search' : 'close'} color={Colors.text}
            label={search === null ? 'Search games' : 'Close search'}
            onPress={() => setSearch(search === null ? '' : null)} />
        </View>
        {search !== null && <JournalTextInput autoFocus placeholder="Search games" accessibilityLabel="Search games"
          value={search} onChangeText={setSearch} style={styles.search} />}
        {!query && (
          <Pressable accessibilityRole="button" onPress={() => router.navigate({ pathname: '/calendar', params: { date: todayISO(), occasionJump: Date.now().toString() } })}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.75 }]}>
            <ThemedText type="smallBold" themeColor="textSecondary">Question of the day</ThemedText>
            <ThemedText type="subtitle">{questionFor(todayISO())}</ThemedText>
            <ThemedText type="button" themeColor="accent">Open calendar</ThemedText>
          </Pressable>
        )}
        <ThemedText type="pageTitle">Play together</ThemedText>
        <View>
          {showCrossword && <SettingsRow icon="crossword" title="Mini Crossword"
            detail="Take turns solving today’s puzzle on one phone." opensPage onPress={() => router.push('/play/crossword')} />}
          {results.map((id, i) => <SettingsRow key={id} icon={icons[id]} title={games[id].title}
            detail={games[id].instructions} opensPage divider={showCrossword || i > 0} onPress={() => router.push(`/play/${id}`)} />)}
          {!showCrossword && !results.length && <ThemedText themeColor="textSecondary">No matching games</ThemedText>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: Spacing.three, gap: Spacing.three },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  search: { minHeight: 44, borderRadius: 12, paddingHorizontal: Spacing.three, fontSize: 16, backgroundColor: Colors.backgroundElement },
  card: { backgroundColor: '#E6F4FF', borderRadius: Spacing.four, padding: Spacing.four, gap: Spacing.three },
});
