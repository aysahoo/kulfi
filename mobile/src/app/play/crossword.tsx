import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { CrosswordCompletion } from '@/components/crossword/crossword-completion';
import { CrosswordGrid } from '@/components/crossword/crossword-grid';
import { CrosswordKeyboard } from '@/components/crossword/crossword-keyboard';
import { GameHeader } from '@/components/game-header';
import { Icon } from '@/components/icons';
import { IconButton } from '@/components/icons/icon-button';
import { iconTiming } from '@/components/icons/motion';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { themed, useTheme } from '@/hooks/use-theme';
import { useCrossword, usePuzzleDay } from '@/hooks/use-crossword';
import { formatTime } from '@/lib/crossword/daily';
import { formatEntryDate } from '@/lib/format';

function WordProgress({ count, total }: { count: number; total: number }) {
  const styles = useStyles();
  const percent = useSharedValue(count * 100 / total);
  useEffect(() => {
    percent.set(withTiming(count * 100 / total, iconTiming(320)));
  }, [count, total, percent]);
  const fill = useAnimatedStyle(() => ({ width: `${percent.get()}%` }));
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel="Words solved"
      accessibilityValue={{ min: 0, max: total, now: count }}>
      <Animated.View style={[styles.fill, fill]}><View style={styles.glint} /></Animated.View>
    </View>
  );
}

function exitGame() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Crossword() {
  const day = usePuzzleDay();
  return <DailyCrossword key={day.date} {...day} />;
}

function DailyCrossword({ date, running }: { date: string; running: boolean }) {
  const colors = useTheme();
  const styles = useStyles();
  const { board, game, puzzle, act, locked, solved, complete, seconds, streak, temporary } = useCrossword(date, running);
  const [hintsOpen, setHintsOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const availableHeight = height - insets.top - insets.bottom;
  const compact = availableHeight < 640;
  const boardWidth = Math.min(342, width - insets.left - insets.right - 40, Math.max(220, availableHeight - 390));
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
        <GameHeader title="Mini Crossword" onBack={exitGame}>
          {!complete && (
            <RaisedButton compact secondary label="Hints and puzzle details" onPress={() => setHintsOpen(true)}>
              <Icon name="info" color={colors.accent} />
            </RaisedButton>
          )}
        </GameHeader>
        {!complete && (
          <View style={styles.status}>
            <View style={styles.meta}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.clock}>{formatTime(seconds)}</ThemedText>
              <ThemedText type="button" themeColor="accent" accessibilityLiveRegion="polite" style={styles.center}>
                {`Player ${game.partner}’s turn`}
              </ThemedText>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.count}
                accessibilityLabel={`${solved.length} of ${board.words.length} solved`}>
                {solved.length} / {board.words.length}
              </ThemedText>
            </View>
            <WordProgress count={solved.length} total={board.words.length} />
          </View>
        )}
        {temporary && <ThemedText type="small" style={styles.center}>Progress will last for this session only.</ThemedText>}
        <ScrollView contentContainerStyle={[styles.content, compact && styles.compactContent]} showsVerticalScrollIndicator={false}>
          {complete ? (
            <CrosswordCompletion seconds={seconds} words={board.words.length} hints={game.hints}
              streak={streak} prompt={puzzle.prompt} finish={exitGame} />
          ) : (
            <>
              <View style={styles.board}>
                <CrosswordGrid board={board} game={game} locked={locked} width={boardWidth} select={cell => act({ type: 'select', cell })} />
              </View>
              <View style={[styles.controls, { paddingBottom: Math.max(0, 8 - insets.bottom) }]}>
                <View style={[styles.clue, compact && styles.compactClue, !!feedback && (mistakes ? styles.retry : styles.correct)]}>
                  <IconButton name="back" label="Previous clue" color={colors.text} onPress={() => act({ type: 'move', delta: -1 })} />
                  <View style={styles.flex} accessibilityLiveRegion="polite">
                    <ThemedText type="smallBold" style={[styles.center, styles.blue, !!feedback && { color: mistakes ? colors.error : colors.success }]}>
                      {entry.number} {entry.direction}{feedback ? ` · ${feedback}` : ''}
                    </ThemedText>
                    <ThemedText type="button" style={styles.center}>{entry.clue}</ThemedText>
                  </View>
                  <IconButton name="chevron" label="Next clue" color={colors.text} onPress={() => act({ type: 'move', delta: 1 })} />
                </View>
                <CrosswordKeyboard act={act} />
              </View>
            </>
          )}
        </ScrollView>
      </View>
      <Modal transparent visible={hintsOpen} animationType={reduceMotion ? "none" : "fade"} onRequestClose={() => setHintsOpen(false)}>
        <View style={styles.modal}>
          <Pressable accessibilityLabel="Close hints" accessibilityRole="button" style={StyleSheet.absoluteFill} onPress={() => setHintsOpen(false)} />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.sheetHeader}>
              <ThemedText type="pageTitle" accessibilityRole="header" style={styles.flex}>Hints used · {game.hints}</ThemedText>
              <IconButton name="close" label="Close" color={colors.text} onPress={() => setHintsOpen(false)} />
            </View>
            <ThemedText type="small" themeColor="textSecondary">{puzzle.theme} · {formatEntryDate(date, 'short')}</ThemedText>
            <RaisedButton secondary label="Check word" disabled={!canCheck} onPress={() => hint('check')} />
            <RaisedButton label="Reveal a letter" onPress={() => hint('reveal')} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { width: '100%', maxWidth: 520, alignSelf: 'center', flex: 1 },
  flex: { flex: 1 },
  center: { textAlign: 'center', flexShrink: 1 },
  blue: { color: colors.accent },
  retry: { backgroundColor: colors.errorTint },
  correct: { backgroundColor: colors.successTint },
  track: { height: 16, backgroundColor: colors.border, borderRadius: 8 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 8, overflow: 'hidden' },
  glint: { marginHorizontal: 8, marginTop: 4, borderRadius: 2, height: 4, backgroundColor: 'rgba(255, 255, 255, 0.24)' },
  content: { flexGrow: 1, justifyContent: 'space-between', gap: 8 },
  compactContent: { gap: 4 },
  compactClue: { paddingVertical: 2, minHeight: 52 },
  board: { flexGrow: 1, justifyContent: 'center' },
  status: { gap: 8, marginHorizontal: 20, marginTop: 12, marginBottom: 8 },
  meta: { gap: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clock: { flex: 1, minWidth: 44, fontVariant: ['tabular-nums'] },
  count: { flex: 1, minWidth: 44, textAlign: 'right', fontVariant: ['tabular-nums'] },
  clue: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingVertical: 6, paddingHorizontal: 4, borderRadius: 18 },
  controls: { paddingHorizontal: 12, gap: 8 },
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
  sheet: { alignSelf: 'center', width: '100%', maxWidth: 520, backgroundColor: colors.background, padding: 20, gap: 14, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
}));
