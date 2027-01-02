import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CrosswordKeyboard } from '@/components/crossword/crossword-keyboard';
import { GamePause } from '@/components/game-pause';
import { usePlayerNames } from '@/hooks/use-couple';
import { useGamePause } from '@/hooks/use-game-pause';
import { GameHeader } from '@/components/game-header';
import { LetterTile } from '@/components/letter-tile';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { useClues } from '@/constants/relay';
import { themed, usePlayers, useTheme } from '@/hooks/use-theme';
import { usePuzzleDay } from '@/hooks/use-crossword';
import { dailyIndex } from '@/lib/crossword/daily';
import { finishGame } from '@/lib/play-streak';
import { relayStorage as storage } from '@/lib/relay/storage';
import { dictionary } from '@/lib/relay/dictionary';
import { ended, limit, restoreRelay, score, submit, words, type Mark, type Relay } from '@/lib/relay/engine';

export default function WordRelay() {
  const { date } = usePuzzleDay();
  return <DailyRelay key={date} date={date} />;
}

function DailyRelay({ date }: { date: string }) {
  const colors = useTheme();
  const names = usePlayerNames();
  const players = usePlayers();
  const styles = useStyles();
  const clues = useClues();
  const reduced = useReducedMotion();
  const [game, setGame] = useState(() => restoreRelay(date, dailyIndex(date, words.length), storage.load()));
  const [message, setMessage] = useState('');
  const [temporary, setTemporary] = useState(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const availableHeight = height - insets.top - insets.bottom;
  const compact = availableHeight < 700;
  const gap = compact ? 5 : 8;
  const side = Math.floor(Math.min(62, (width - 40 - 4 * gap - insets.left - insets.right) / 5,
    Math.max(40, (availableHeight - 358 - 4 * gap) / 5)));
  const { answer, draft, guesses: list, starter } = game;
  const done = ended(list, answer);
  const won = list.includes(answer);
  const player = (starter - 1 + list.length) % 2 === 0 ? 1 : 2;
  const turnLabel = `${names[player]}’s turn`;
  const pause = useGamePause(!done && (list.length > 0 || draft.length > 0), () => {
    if (!done) storage.save({ ...game, guesses: [], draft: '' });
  });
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
    const next = submit(game, dictionary);
    if (typeof next === 'string') {
      setMessage(next);
      return;
    }
    commit(next);
    if (ended(next.guesses, next.answer)) finishGame(date);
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
        <GameHeader title="Word Relay" onBack={pause.back} />
        {temporary && <ThemedText type="small" style={styles.center}>Progress will last for this session only.</ThemedText>}
        <ScrollView contentContainerStyle={[styles.content, compact && styles.compact]}>
          {!done && (
            <ThemedText type="button" accessibilityLiveRegion="polite"
              style={[styles.center, { color: message ? colors.error : players[player].ink }]}>
              {message || turnLabel}
            </ThemedText>
          )}
          <View style={[styles.board, { gap }, !done && styles.playArea]}>
            {Array.from({ length: done ? list.length : limit }, (_, row) => {
              const current = row === list.length;
              const word = list[row] ?? (current ? draft : '');
              const owner = (starter - 1 + row) % 2 === 0 ? 1 : 2;
              const description = Array.from(word, (letter, i) =>
                rows[row] ? `${letter} ${clues[rows[row][i]].label}` : letter).join(', ');
              return (
                <View key={row} style={[styles.row, { gap }]} accessible={!!word || current}
                  accessibilityLabel={`Guess ${row + 1} of ${limit}, ${names[owner]}, ${description || 'blank'}`}>
                  {Array.from({ length: 5 }, (_, i) => {
                    const clue = rows[row] && clues[rows[row][i]];
                    const cursor = current && i === draft.length;
                    const edge = clue?.edge ?? (cursor ? colors.accent : current && word[i] ? colors.selectionEdge : colors.border);
                    const face = clue?.tile ?? (!current ? colors.backgroundElement :
                      word[i] || cursor ? colors.backgroundSelected : colors.background);
                    return (
                      <LetterTile key={i} side={side} letter={word[i]} face={face} edge={edge}
                        ink={clue?.ink ?? colors.text} outlined={current} duration={reduced ? 0 : clue ? 145 : 80}>
                        {cursor && <View style={styles.caret} />}
                      </LetterTile>
                    );
                  })}
                </View>
              );
            })}
          </View>
          {done ? (
            <Animated.View entering={reduced ? undefined : FadeInDown.duration(220)} style={styles.summary}>
              <View style={styles.result} accessible accessibilityLiveRegion="polite"
                accessibilityLabel={won ? 'You solved it together!' : `Today’s word was ${answer}.`}>
                {won ? (
                  <ThemedText type="pageTitle" themeColor="berryText" style={styles.center}>You solved it together!</ThemedText>
                ) : (
                  <>
                    <ThemedText type="smallBold" themeColor="textSecondary" style={styles.center}>Today’s word</ThemedText>
                    <ThemedText type="subtitle" themeColor="berryText" style={styles.answer}
                      adjustsFontSizeToFit numberOfLines={1}>{answer}</ThemedText>
                  </>
                )}
              </View>
              <ThemedText type="small" style={styles.center} themeColor="textSecondary">New word tomorrow</ThemedText>
              <RaisedButton label="Back to games" onPress={pause.leave} />
            </Animated.View>
          ) : (
            <View style={[styles.controls, compact && styles.tightControls]}>
              <CrosswordKeyboard hints={hints} act={action => {
                if (action.type !== 'erase' && action.type !== 'type') return;
                setMessage('');
                commit({ ...game, draft: action.type === 'type'
                  ? (draft + action.letter).slice(0, 5) : draft.slice(0, -1) });
              }} />
              <RaisedButton label="Check word" disabled={draft.length !== 5} onPress={check} />
            </View>
          )}
        </ScrollView>
      </View>
      <GamePause pause={pause} turn={turnLabel} player={player} />
    </SafeAreaView>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 520 },
  center: { textAlign: 'center' },
  content: { flexGrow: 1, justifyContent: 'space-evenly', gap: 12, paddingTop: 4, paddingBottom: 12 },
  compact: { gap: 6, paddingBottom: 4 },
  tightControls: { gap: 3 },
  playArea: { flexGrow: 1, justifyContent: 'center' },
  board: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  caret: { position: 'absolute', width: '40%', height: 3, bottom: '20%', borderRadius: 2, backgroundColor: colors.accent },
  controls: { gap: 8, paddingHorizontal: 12 },
  summary: { paddingHorizontal: 20, gap: 16 },
  result: { gap: 4 },
  answer: { textAlign: 'center', fontSize: 36, lineHeight: 44, letterSpacing: 3 },
}));
