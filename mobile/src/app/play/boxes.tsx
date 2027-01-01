import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing, FadeIn, LayoutAnimationConfig, ZoomIn, useAnimatedStyle, useReducedMotion,
  useSharedValue, withSequence, withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { GameHeader } from '@/components/game-header';
import { iconTiming } from '@/components/icons/motion';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { WinConfetti } from '@/components/win-confetti';
import { themed, useTheme } from '@/hooks/use-theme';
import {
  boardLayout, boxes, dotRadius, draw, edges, gutter, newMatch, overhang,
  position, rematch, restoreMatch, size, type Match, type Player,
} from '@/lib/boxes';
import { gameStorage } from '@/lib/game-storage';

const storage = gameStorage<Match>('kulfi-boxes-v1');
const usePlayers = themed(colors => ({
  1: { icon: 'heart', color: colors.primary, tint: colors.primaryTint, fill: colors.button, ink: colors.berryText },
  2: { icon: 'star', color: colors.sky, tint: colors.backgroundSelected, fill: colors.activeBlue, ink: colors.selectedText },
} as const));
const dots = Array.from({ length: (size + 1) ** 2 }, (_, i) => ({
  row: Math.floor(i / (size + 1)), col: i % (size + 1),
}));

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function Score({ id, value, active }: { id: Player; value: number; active: boolean }) {
  const colors = useTheme();
  const players = usePlayers();
  const styles = useStyles();
  const player = players[id];
  const reduced = useReducedMotion();
  const previous = useRef(value);
  const scale = useSharedValue(1);
  useEffect(() => {
    if (value > previous.current && !reduced) {
      scale.set(withSequence(withTiming(1.16, iconTiming(90)), withTiming(1, iconTiming(150))));
    } else {
      scale.set(1);
    }
    previous.current = value;
  }, [value, reduced, scale]);
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View accessible accessibilityLabel={`Player ${id}, ${player.icon}, ${value} ${value === 1 ? 'box' : 'boxes'}`}
      style={[styles.score, !reduced && {
        transitionProperty: 'backgroundColor', transitionDuration: 130, transitionTimingFunction: 'ease-out',
      }, { backgroundColor: active ? player.fill : player.tint }]}>
      <Icon name={player.icon} color={active ? colors.onButton : player.ink} size={24} variant="filled" />
      <Animated.View style={pulse}>
        <ThemedText type="pageTitle" style={[styles.number, { color: active ? colors.onButton : player.ink }]}>{value}</ThemedText>
      </Animated.View>
    </Animated.View>
  );
}

const capture = ZoomIn.withInitialValues({ transform: [{ scale: 0.78 }] })
  .duration(185).easing(Easing.out(Easing.cubic)).delay(45);

function Board({ state, play, layout, celebrate }: {
  celebrate: boolean;
  state: ReturnType<typeof position>;
  play: (id: number) => void;
  layout: ReturnType<typeof boardLayout>;
}) {
  const colors = useTheme();
  const players = usePlayers();
  const styles = useStyles();
  const { step, side, targets } = layout;
  const reduced = useReducedMotion();
  const thickness = 10;
  const inset = thickness / 2 + 5;
  const boxSide = step - 2 * inset;
  return (
    <View style={{ width: side, height: side, alignSelf: 'center' }}>
      {boxes.map(({ row, col }, i) => {
        const owner = state.owners[i];
        const player = owner && players[owner];
        return (
          <View key={i} pointerEvents="none" accessible={!!owner}
            accessibilityLabel={owner ? `Box row ${row + 1}, column ${col + 1}, Player ${owner}` : undefined}
            style={[styles.box, { top: 22 + row * step + inset, left: 22 + col * step + inset,
              width: boxSide, height: boxSide }]}>
            {player && (
              <Animated.View entering={reduced ? undefined : FadeIn.duration(145)}
                style={[styles.claim, { backgroundColor: player.tint }]}>
                <Animated.View entering={reduced ? undefined : capture}>
                  <Icon name={player.icon} variant="filled" color={player.color} size={boxSide * 0.64} />
                </Animated.View>
              </Animated.View>
            )}
          </View>
        );
      })}
      {edges.map(({ id, row, col, vertical }) => {
        const owner = state.lines[id];
        const label = `${vertical ? 'Vertical' : 'Horizontal'} line, row ${row + 1}, column ${col + 1}`;
        const target = targets[id];
        const restingScale = (step - 36) / step;
        return (
          <Pressable key={id} disabled={!!owner} accessibilityRole={owner ? 'text' : 'button'}
            accessibilityLabel={owner ? `${label}, Player ${owner}` : label}
            onPress={() => play(id)} style={[styles.hit, target]}>
            {({ pressed }) => {
              // Grow the guide from its center without changing the touch area.
              const scale = owner ? 1 : pressed ? 0.94 : restingScale;
              const weight = owner || pressed ? 1 : 0.8;
              return (
                <Animated.View pointerEvents="none" style={[styles.line,
                  vertical ? { width: thickness, height: step, transform: [{ scaleX: weight }, { scaleY: scale }] }
                    : { width: step, height: thickness, transform: [{ scaleX: scale }, { scaleY: weight }] },
                  { backgroundColor: owner || pressed ? players[owner ?? state.turn].color : colors.neutralEdge },
                  !reduced && { transitionProperty: ['transform', 'backgroundColor'],
                    transitionDuration: pressed && !owner ? 75 : 135, transitionTimingFunction: 'ease-out' },
                ]} />
              );
            }}
          </Pressable>
        );
      })}
      {dots.map(({ row, col }) => (
        <View key={row * (size + 1) + col} pointerEvents="none"
          style={[styles.dot, { width: dotRadius * 2, height: dotRadius * 2, borderRadius: dotRadius,
            top: 22 - dotRadius + row * step, left: 22 - dotRadius + col * step }]} />
      ))}
      {celebrate && !reduced && state.winner && (
        <WinConfetti origins={boxes.flatMap(({ row, col }, i) => state.owners[i] === state.winner
          ? [{ x: 22 + (col + 0.5) * step, y: 22 + (row + 0.5) * step }] : [])} />
      )}
    </View>
  );
}

export default function DotsAndBoxes() {
  const colors = useTheme();
  const players = usePlayers();
  const styles = useStyles();
  const [match, setMatch] = useState(() => restoreMatch(storage.load()));
  const [celebrate, setCelebrate] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const [restart, setRestart] = useState(false);
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = boardLayout(width - insets.left - insets.right, height - insets.top - insets.bottom);
  const aligned = { width: layout.contentWidth, alignSelf: 'center' as const };
  const state = position(match);
  const { scores, turn, earned, winner } = state;
  const activePlayer = winner ?? turn;
  const compact = layout.contentWidth < 320;
  const canRestart = match.moves.length > 0 && !winner;

  function commit(next: Match) {
    setCelebrate(next.moves.length === edges.length);
    setTemporary(!storage.save(next));
    setMatch(next);
  }

  function play(id: number) {
    const next = draw(match, id);
    if (next === match) return;
    commit(next);
    if (Platform.OS !== 'web') {
      const feedback = position(next).earned
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync();
      void feedback.catch(() => {});
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <GameHeader title="Dots &amp; Boxes" onBack={leave}>
        <RaisedButton compact secondary label="Restart match" disabled={!canRestart} onPress={() => setRestart(true)}>
          <Icon name="restart" color={canRestart ? colors.accent : colors.iconMuted} />
        </RaisedButton>
      </GameHeader>
      <View style={[styles.container, { width: layout.side }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.scores, aligned]}>
            <Score id={1} value={scores[1]} active={activePlayer === 1} />
            <ThemedText accessibilityLiveRegion="polite" type={winner && !compact ? 'pageTitle' : 'button'}
              style={[styles.turn, { color: players[activePlayer].ink }]}>
              {winner ? `Player ${winner} wins!` : earned ? `Player ${turn} again` : `Player ${turn}’s turn`}
            </ThemedText>
            <Score id={2} value={scores[2]} active={activePlayer === 2} />
          </View>
          <LayoutAnimationConfig skipEntering>
            <Board celebrate={celebrate} state={state} play={play} layout={layout} />
          </LayoutAnimationConfig>
          <View style={[styles.footer, aligned]}>
            {winner ? (
              <RaisedButton label="Rematch" onPress={() => commit(rematch(match))} />
            ) : !match.moves.length ? (
              <ThemedText type="small" style={styles.center} themeColor="textSecondary">
                Tap a line. Close a box to go again.
              </ThemedText>
            ) : earned === 2 && (
              <ThemedText type="smallBold" style={styles.center} themeColor="textSecondary">
                Two boxes in one move!
              </ThemedText>
            )}
            {temporary && <ThemedText type="small" style={styles.center}>Progress will last for this session only.</ThemedText>}
          </View>
        </ScrollView>
      </View>
      <Modal visible={restart} transparent animationType={reduceMotion ? 'none' : 'fade'} onRequestClose={() => setRestart(false)}>
        <View style={styles.overlay}>
          <ScrollView style={styles.dialog} contentContainerStyle={styles.dialogBody} accessibilityViewIsModal onAccessibilityEscape={() => setRestart(false)}>
            <ThemedText type="pageTitle" accessibilityRole="header">Restart match?</ThemedText>
            <ThemedText themeColor="textSecondary">This clears the board and both scores.</ThemedText>
            <RaisedButton secondary label="Restart" onPress={() => { commit(newMatch(match.starter)); setRestart(false); }} />
            <RaisedButton label="Keep playing" onPress={() => setRestart(false)} />
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, alignSelf: 'center', paddingBottom: gutter, paddingTop: 8 },
  center: { textAlign: 'center', flexShrink: 1 },
  content: { flexGrow: 1, justifyContent: 'center', gap: gutter - overhang },
  scores: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  score: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, paddingHorizontal: 8, minWidth: 64, minHeight: 44, borderRadius: 16 },
  number: { fontVariant: ['tabular-nums'] },
  turn: { flex: 1, textAlign: 'center', fontWeight: '900' },
  hit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  line: { borderRadius: 5, flexShrink: 0 },
  box: { position: 'absolute', backgroundColor: colors.backgroundElement, borderRadius: 16 },
  claim: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  dot: { position: 'absolute', backgroundColor: colors.text },
  footer: { minHeight: 56, justifyContent: 'center', gap: 10 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.scrim, padding: gutter },
  dialog: { flexGrow: 0, width: '100%', maxWidth: 400, backgroundColor: colors.background, borderRadius: 24 },
  dialogBody: { padding: gutter, gap: 16 },
}));
