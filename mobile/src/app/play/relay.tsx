import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CrosswordKeyboard } from '@/components/crossword/crossword-keyboard';
import { IconButton } from '@/components/icons/icon-button';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { usePuzzleDay } from '@/hooks/use-crossword';
import { dailyIndex } from '@/lib/crossword/daily';
import { gameStorage } from '@/lib/game-storage';
import { dictionary } from '@/lib/relay/dictionary';
import { ended, limit, pairs, restoreRelay, score, submit, type Mark, type Relay } from '@/lib/relay/engine';

const storage = gameStorage<Relay>('kulfi-relay-v1');
const clues = {
  exact: { label: 'Right spot', color: Colors.successTint, ink: Colors.success, edge: Colors.button, rank: 3 },
  near: { label: 'Move it', color: '#FFF0BF', ink: '#754200', edge: Colors.gold, rank: 2 },
  miss: { label: 'No match', color: Colors.border, ink: Colors.textSecondary, edge: '#B9CBD6', rank: 1 },
};

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function WordRelay() {
  const { date } = usePuzzleDay();
  return <DailyRelay key={date} date={date} />;
}

function DailyRelay({ date }: { date: string }) {
  const [theme, ...answers] = pairs[dailyIndex(date, pairs.length)];
  const [game, setGame] = useState(() => restoreRelay(date, answers, storage.load()));
  const [message, setMessage] = useState('');
  const [temporary, setTemporary] = useState(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = height - insets.top - insets.bottom < 700;
  const side = Math.floor(Math.min(62, (width - 60 - insets.left - insets.right) / 5,
    Math.max(40, (height - insets.top - insets.bottom - 425) / 5)));
  const { round, draft, guesses } = game;
  const answer = answers[round];
  const list = guesses[round];
  const done = ended(list, answer);
  const won = list.includes(answer);
  const firstWon = guesses[0].includes(answers[0]);
  const total = Number(firstWon) + Number(guesses[1].includes(answers[1]));
  const previousTurns = round === 0 ? 0 : guesses[0].length;
  const player = (previousTurns + list.length) % 2 + 1;
  const hints: Record<string, typeof clues[Mark]> = {};
  const rows = list.map(word => {
    const marks = score(word, answer);
    marks.forEach((mark, i) => {
      if (!hints[word[i]] || hints[word[i]].rank < clues[mark].rank) hints[word[i]] = clues[mark];
    });
    return marks;
  });

  function commit(next: Relay) {
    setTemporary(!storage.save(next));
    setGame(next);
  }

  function check() {
    const next = submit(game, answer, dictionary);
    if (typeof next === 'string') {
      setMessage(next);
      return;
    }
    commit(next);
    setMessage('');
    if (Platform.OS !== 'web') {
      const feedback = draft === answer
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync();
      void feedback.catch(() => {});
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.container}>
        <View style={styles.nav}>
          <IconButton name="back" label="Back" color={Colors.text} onPress={leave} />
          <ThemedText type="pageTitle" accessibilityRole="header">Word Relay</ThemedText>
          <ThemedText type="smallBold" themeColor="accent" style={styles.count}>{round + 1} / 2</ThemedText>
        </View>
        {temporary && <ThemedText type="small" style={styles.center}>Progress will last for this session only.</ThemedText>}
        <ScrollView contentContainerStyle={[styles.content, compact && styles.compact]}>
          <View style={styles.theme}>
            <ThemedText type="pageTitle" style={styles.center}>{theme}</ThemedText>
            {!done && (
              <ThemedText type="smallBold" accessibilityLiveRegion="polite" themeColor="accent" style={styles.center}>
                {`Player ${player}’s turn`}
                <ThemedText type="small" themeColor="textSecondary">
                  {round === 0 ? '  ·  Guess a five-letter word'
                    : firstWon ? `  ·  Starts with ${answer[0]}` : `  ·  Goes with ${answers[0]}`}
                </ThemedText>
              </ThemedText>
            )}
          </View>
          <View key={round} style={styles.board}>
            {Array.from({ length: done ? list.length : limit }, (_, row) => {
              const current = row === list.length;
              const word = list[row] ?? (current ? draft : '');
              const owner = (previousTurns + row) % 2 + 1;
              const description = Array.from(word, (letter, i) =>
                rows[row] ? `${letter} ${clues[rows[row][i]].label}` : letter).join(', ');
              return (
                <View key={row} style={styles.row} accessible={!!word || current}
                  accessibilityLabel={`Guess ${row + 1} of ${limit}, Player ${owner}, ${description || 'blank'}`}>
                  {Array.from({ length: 5 }, (_, i) => {
                    const clue = rows[row] && clues[rows[row][i]];
                    return (
                      <Animated.View key={clue ? 'answer' + i : i}
                        entering={clue ? ZoomIn.duration(180).delay(35 * i) : undefined}
                        style={[styles.tile, { width: side, height: side }, current && !!word[i] && styles.active,
                          current && i === draft.length && styles.cursor,
                          clue && { backgroundColor: clue.color, borderColor: clue.edge }]}>
                        <ThemedText maxFontSizeMultiplier={1.15} style={{ fontWeight: '900', color: clue?.ink ?? Colors.text,
                          fontSize: side * 0.47, lineHeight: side * 0.61 }}>{word[i]}</ThemedText>
                      </Animated.View>
                    );
                  })}
                </View>
              );
            })}
          </View>
          {done ? (
            <Animated.View entering={FadeInDown.duration(260)} style={styles.summary}>
              <ThemedText type="pageTitle" accessibilityLiveRegion="polite" style={styles.center}>
                {round === 0 ? (won ? 'You unlocked a clue!' : `The word was ${answer}.`)
                  : total === 2 ? 'You solved both words!' : `${total} of 2 words solved`}
              </ThemedText>
              <ThemedText style={styles.center} themeColor="textSecondary">
                {round === 0 ? `Pass to Player ${player} for the second word.` : `${answers.join('  +  ')}\nA new pair arrives tomorrow.`}
              </ThemedText>
              <RaisedButton label={round === 0 ? 'Next word' : 'Back to games'}
                onPress={() => round === 0 ? commit({ ...game, round: 1 }) : leave()} />
            </Animated.View>
          ) : (
            <View style={[styles.controls, compact && styles.tightControls]}>
              {message ? (
                <ThemedText accessibilityRole="alert" type="smallBold" themeColor="error" style={styles.center}>
                  {message}
                </ThemedText>
              ) : (
                <View style={styles.legend}>
                  {Object.values(clues).map(clue => (
                    <View key={clue.label} style={styles.legendItem}>
                    <View style={[styles.swatch, { backgroundColor: clue.edge }]} />
                    <ThemedText type="small" themeColor="textSecondary">{clue.label}</ThemedText>
                  </View>
                ))}
                </View>
              )}
              <View style={styles.keyboard}>
                <CrosswordKeyboard hints={hints} act={action => {
                  if (action.type !== 'erase' && action.type !== 'type') return;
                  setMessage('');
                  commit({ ...game, draft: action.type === 'type'
                    ? (draft + action.letter).slice(0, 5) : draft.slice(0, -1) });
                }} />
              </View>
              <RaisedButton label="Check word" disabled={draft.length !== 5} onPress={check} />
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 520 },
  nav: { minHeight: 50, paddingHorizontal: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { width: 44, textAlign: 'center' },
  center: { textAlign: 'center' },
  content: { flexGrow: 1, justifyContent: 'space-evenly', gap: 12, paddingBottom: 12 },
  compact: { gap: 6, paddingBottom: 4 },
  tightControls: { gap: 3 },
  theme: { alignItems: 'center', marginHorizontal: 16, gap: 2 },
  board: { alignItems: 'center', gap: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  tile: { borderRadius: 12, borderWidth: 2, borderBottomWidth: 4, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: Colors.backgroundSelected, borderColor: '#9EDFFF' },
  cursor: { borderColor: Colors.sky, backgroundColor: Colors.backgroundSelected },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { height: 11, width: 11, borderRadius: 4 },
  legend: { flexDirection: 'row', gap: 14, justifyContent: 'center', flexWrap: 'wrap' },
  controls: { gap: 8, paddingHorizontal: 12 },
  keyboard: { backgroundColor: Colors.backgroundElement, marginHorizontal: -12 },
  summary: { alignItems: 'center', paddingHorizontal: 20, gap: 14 },
});
