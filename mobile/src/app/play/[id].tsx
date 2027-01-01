import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/icons/icon-button';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useLibrary } from '@/hooks/use-library';
import { games } from '@/lib/games';

export default function Play() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { saved, custom, toggle, temporary } = useLibrary();
  const [index, setIndex] = useState(0);
  const game = Object.hasOwn(games, id) ? games[id as keyof typeof games] : undefined;
  const questions = game?.questions ?? (id === 'custom' ? custom : id === 'saved' ? saved : []);
  const current = Math.min(index, questions.length - 1);
  const question = questions[current];
  const favorite = saved.includes(question);
  const last = current === questions.length - 1;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.page}>
      <ThemedText type="pageTitle">{game?.title ?? (id === 'custom' ? 'Our questions' : 'Saved questions')}</ThemedText>
      {question ? <>
        <ThemedText themeColor="textSecondary">{game?.instructions ?? 'Take turns answering together.'}</ThemedText>
        <View style={styles.card}>
          <View style={styles.row}>
            <ThemedText type="smallBold">{current + 1} / {questions.length}</ThemedText>
            <IconButton name="bookmark" variant={favorite ? 'filled' : 'outline'} color={Colors.text}
              label={favorite ? 'Unsave question' : 'Save question'} onPress={() => toggle('saved', question)} />
          </View>
          <ThemedText accessibilityLiveRegion="polite" type="subtitle">{question}</ThemedText>
        </View>
        <View style={styles.row}>
          <IconButton name="back" label="Previous question" disabled={current === 0} color={Colors.text}
            onPress={() => setIndex(current - 1)} />
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => last ? router.back() : setIndex(current + 1)}>
            <ThemedText type="button" themeColor="onButton">{last ? 'Finish' : 'Next question'}</ThemedText>
          </Pressable>
        </View>
      </> : <>
        <ThemedText>{id === 'custom' ? 'Write your first question together.' : 'Tap the bookmark during a game to save a question here.'}</ThemedText>
        <Pressable accessibilityRole="button" style={styles.button}
          onPress={() => id === 'custom' ? router.replace('/new-question') : router.dismissTo('/')}>
          <ThemedText type="button" themeColor="onButton">{id === 'custom' ? 'Add a question' : 'Browse games'}</ThemedText>
        </Pressable>
      </>}
      {temporary && <ThemedText>Storage unavailable. Changes will last for this session.</ThemedText>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', padding: Spacing.four, gap: Spacing.three, justifyContent: 'center' },
  card: { backgroundColor: Colors.backgroundElement, padding: Spacing.four, gap: Spacing.four, borderRadius: 24, minHeight: 260 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: { borderRadius: 999, backgroundColor: Colors.button, paddingVertical: 16, paddingHorizontal: 24, alignItems: 'center' },
});
