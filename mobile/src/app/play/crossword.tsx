import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CrosswordCompletion } from '@/components/crossword/crossword-completion';
import { CrosswordGrid } from '@/components/crossword/crossword-grid';
import { CrosswordKeyboard } from '@/components/crossword/crossword-keyboard';
import { Icon } from '@/components/icons';
import { IconButton } from '@/components/icons/icon-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useCrossword, usePuzzleDay } from '@/hooks/use-crossword';
import { formatTime } from '@/lib/crossword/daily';
import { formatEntryDate } from '@/lib/format';

function exitGame() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Crossword() {
  const day = usePuzzleDay();
  return <DailyCrossword key={day.date} {...day} />;
}

function DailyCrossword({ date, running }: { date: string; running: boolean }) {
  const { board, game, puzzle, act, locked, solved, complete, seconds, streak, temporary } = useCrossword(date, running);
  const [hintsOpen, setHintsOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const boardWidth = Math.min(356, width - insets.left - insets.right - 36, Math.max(236, height - insets.top - insets.bottom - 424));
  const entry = board.words[game.word];
  const canCheck = !game.checked && entry.cells.some(i => !locked.has(i) && game.letters[i]);
  const mistakes = entry.cells.filter(i => game.letters[i] && game.letters[i] !== board.solution[i]).length;
  const full = entry.cells.every(i => game.letters[i]);
  const feedback = game.checked ? (mistakes ? `${mistakes} incorrect` : 'Correct so far') : full ? 'Try again' : '';

  function hint(type: 'reveal' | 'check') {
    setHintsOpen(false);
    act({ type });
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.container}>
        <View style={styles.nav}>
          <View style={styles.action}><IconButton name="back" label="Back" color={Colors.text} onPress={exitGame} /></View>
          <ThemedText type="pageTitle" accessibilityRole="header">Mini Crossword</ThemedText>
          <View style={[styles.action, { alignItems: 'flex-end' }]}>
            {!complete && <Pressable accessibilityRole="button" style={styles.hint} onPress={() => setHintsOpen(true)}>
              <ThemedText type="button" style={styles.blue}>Hint</ThemedText>
            </Pressable>}
          </View>
        </View>
        {temporary && <ThemedText type="small" style={styles.center}>Progress will last for this session only.</ThemedText>}
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {complete ? (
            <CrosswordCompletion seconds={seconds} words={board.words.length} hints={game.hints}
              streak={streak} prompt={puzzle.prompt} finish={exitGame} />
          ) : (
            <>
              <View style={styles.meta}>
                <View style={styles.flex}>
                  <ThemedText type="small" themeColor="textSecondary">{formatEntryDate(date, 'short')}</ThemedText>
                  <ThemedText type="pageTitle">{puzzle.theme}</ThemedText>
                </View>
                <Icon name="clock" color={Colors.textSecondary} size={18} />
                <ThemedText style={styles.clock}>{formatTime(seconds)}</ThemedText>
              </View>
              <CrosswordGrid board={board} game={game} locked={locked} width={boardWidth} select={cell => act({ type: 'select', cell })} />
              <View style={styles.turn}>
                <Icon name="partner" variant="filled" color={game.partner === 1 ? '#0075C5' : '#A04477'} size={21} />
                <ThemedText type="smallBold" accessibilityLiveRegion="polite" style={styles.flex}>
                  {solved.length && !entry.cells.some(i => !locked.has(i) && game.letters[i])
                    ? `Pass to Player ${game.partner}` : `Player ${game.partner}’s turn`}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">{solved.length} of {board.words.length} solved</ThemedText>
              </View>
              <View>
                <View style={styles.clue}>
                  <IconButton name="back" label="Previous clue" color={Colors.text} onPress={() => act({ type: 'move', delta: -1 })} />
                  <View style={styles.flex} accessibilityLiveRegion="polite">
                    <ThemedText type="smallBold" style={styles.blue}>
                      {entry.number} {entry.direction} · {entry.cells.length} letters{feedback ? ` · ${feedback}` : ''}
                    </ThemedText>
                    <ThemedText type="button">{entry.clue}</ThemedText>
                  </View>
                  <IconButton name="chevron" label="Next clue" color={Colors.text} onPress={() => act({ type: 'move', delta: 1 })} />
                </View>
                <View style={styles.keys}><CrosswordKeyboard act={act} /></View>
              </View>
            </>
          )}
        </ScrollView>
      </View>
      <Modal transparent visible={hintsOpen} animationType="fade" onRequestClose={() => setHintsOpen(false)}>
        <View style={styles.modal}>
          <Pressable accessibilityLabel="Close hints" accessibilityRole="button" style={StyleSheet.absoluteFill} onPress={() => setHintsOpen(false)} />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.sheetHeader}>
              <ThemedText type="pageTitle">Hints used · {game.hints}</ThemedText>
              <IconButton name="close" label="Close" color={Colors.text} onPress={() => setHintsOpen(false)} />
            </View>
            <ThemedText themeColor="textSecondary">Take turns after each solved word. Tap a crossing twice to change direction.</ThemedText>
            <Pressable accessibilityRole="button" disabled={!canCheck} onPress={() => hint('check')}
              style={[styles.option, !canCheck && { opacity: 0.4 }]}>
              <ThemedText type="button">Check word</ThemedText>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => hint('reveal')} style={[styles.option, { backgroundColor: Colors.button }]}>
              <ThemedText type="button" themeColor="onButton">Reveal a letter</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  container: { width: '100%', maxWidth: 520, alignSelf: 'center', flex: 1 },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  nav: { minHeight: 48, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  action: { width: 60 },
  hint: { minHeight: 44, minWidth: 52, alignItems: 'center', justifyContent: 'center' },
  blue: { color: '#0065AA' },
  content: { flexGrow: 1, justifyContent: 'space-between', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: 20, paddingVertical: 4 },
  clock: { fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  turn: { marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 30 },
  clue: { flexDirection: 'row', alignItems: 'center', minHeight: 84, paddingVertical: 8, backgroundColor: '#E1F2FF', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  keys: { backgroundColor: '#E6E9EE' },
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0005' },
  sheet: { alignSelf: 'center', width: '100%', maxWidth: 520, backgroundColor: Colors.background, padding: 20, gap: 14, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  option: { padding: 15, backgroundColor: Colors.backgroundElement, borderRadius: 30, alignItems: 'center' },
});
