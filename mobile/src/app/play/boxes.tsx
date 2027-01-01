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
import { IconButton } from '@/components/icons/icon-button';
import { iconTiming } from '@/components/icons/motion';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import {
  boardLayout, boxes, dotRadius, draw, edges, gutter, newMatch, overhang,
  position, rematch, restoreMatch, size, type Match, type Player,
} from '@/lib/boxes';
import { gameStorage } from '@/lib/game-storage';

const storage = gameStorage<Match>('kulfi-boxes-v1');
const players = {
  1: { icon: 'heart', color: Colors.button, tint: Colors.primaryTint, ink: Colors.onSecondaryButton },
  2: { icon: 'star', color: Colors.accent, tint: Colors.backgroundSelected, ink: Colors.accent },
} as const;
const dots = Array.from({ length: (size + 1) ** 2 }, (_, i) => ({
  row: Math.floor(i / (size + 1)), col: i % (size + 1),
}));

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function Score({ id, value, active }: { id: Player; value: number; active: boolean }) {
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
        transitionProperty: 'borderColor', transitionDuration: 130, transitionTimingFunction: 'ease-out',
      }, { backgroundColor: player.tint, borderColor: active ? player.color : player.tint }]}>
      <Icon name={player.icon} color={player.color} size={22} variant="filled" />
      <Animated.View style={pulse}>
        <ThemedText type="pageTitle" style={[styles.number, { color: player.ink }]}>{value}</ThemedText>
      </Animated.View>
    </Animated.View>
  );
}

const capture = ZoomIn.withInitialValues({ transform: [{ scale: 0.78 }] })
  .duration(185).easing(Easing.out(Easing.cubic)).delay(45);

function Board({ state, play, layout }: {
  state: ReturnType<typeof position>;
  play: (id: number) => void;
  layout: ReturnType<typeof boardLayout>;
}) {
  const { step, side, targets } = layout;
  const reduced = useReducedMotion();
  const thickness = 8;
  return (
    <View style={{ width: side, height: side, alignSelf: 'center' }}>
      {boxes.map(({ row, col }, i) => {
        const owner = state.owners[i];
        if (!owner) return null;
        const player = players[owner];
        return (
          <Animated.View key={i} entering={reduced ? undefined : FadeIn.duration(145)} accessible
            accessibilityLabel={`Box row ${row + 1}, column ${col + 1}, Player ${owner}`}
            style={[styles.box, { top: 22 + row * step, left: 22 + col * step,
              width: step, height: step, backgroundColor: player.tint }]}>
            <Animated.View entering={reduced ? undefined : capture}>
              <Icon name={player.icon} variant="filled" color={player.color} size={step * 0.45} />
            </Animated.View>
          </Animated.View>
        );
      })}
      {edges.map(({ id, row, col, vertical }) => {
        const owner = state.lines[id];
        const label = `${vertical ? 'Vertical' : 'Horizontal'} line, row ${row + 1}, column ${col + 1}`;
        const target = targets[id];
        const restingScale = (step - 44) / step;
        return (
          <Pressable key={id} disabled={!!owner} accessibilityRole={owner ? 'text' : 'button'}
            accessibilityLabel={owner ? `${label}, Player ${owner}` : label}
            onPress={() => play(id)} style={[styles.hit, target]}>
            {({ pressed }) => {
              // Grow the guide from its center without changing the touch area.
              const scale = owner ? 1 : pressed ? 0.84 : restingScale;
              return (
                <Animated.View pointerEvents="none" style={[styles.line,
                  vertical ? { width: thickness, height: step, transform: [{ scaleY: scale }] }
                    : { width: step, height: thickness, transform: [{ scaleX: scale }] },
                  { backgroundColor: owner || pressed ? players[owner ?? state.turn].color : '#CFDBE4' },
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
    </View>
  );
}

export default function DotsAndBoxes() {
  const [match, setMatch] = useState(() => restoreMatch(storage.load()));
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

  function commit(next: Match) {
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
      <View style={[styles.container, { width: layout.side }]}>
        <View style={styles.header}>
          <IconButton name="back" label="Back" color={Colors.text} onPress={leave} />
          <ThemedText type="pageTitle" accessibilityRole="header" style={styles.center}>Dots &amp; Boxes</ThemedText>
          <IconButton name="restart" label="Restart match" color={Colors.accent} disabled={!match.moves.length || !!winner}
            onPress={() => setRestart(true)} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.scores, aligned]}>
            <Score id={1} value={scores[1]} active={activePlayer === 1} />
            <ThemedText accessibilityLiveRegion="polite" type="button"
              style={[styles.turn, { color: players[activePlayer].ink }]}>
              {winner ? `Player ${winner} wins!` : earned ? `Player ${turn} goes again` : `Player ${turn}’s turn`}
            </ThemedText>
            <Score id={2} value={scores[2]} active={activePlayer === 2} />
          </View>
          <View style={styles.playArea}>
            <LayoutAnimationConfig skipEntering>
              <Board state={state} play={play} layout={layout} />
            </LayoutAnimationConfig>
          </View>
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
          <View style={styles.dialog} accessibilityViewIsModal onAccessibilityEscape={() => setRestart(false)}>
            <ThemedText type="pageTitle">Restart match?</ThemedText>
            <ThemedText themeColor="textSecondary">This clears the board and both scores.</ThemedText>
            <RaisedButton secondary label="Restart" onPress={() => { commit(newMatch(match.starter)); setRestart(false); }} />
            <RaisedButton label="Keep playing" onPress={() => setRestart(false)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, alignSelf: 'center', paddingVertical: gutter, gap: gutter },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 },
  center: { textAlign: 'center', flexShrink: 1 },
  content: { flexGrow: 1, gap: gutter - overhang },
  playArea: { flexGrow: 1, justifyContent: 'center' },
  scores: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  score: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingHorizontal: 10, minWidth: 70, minHeight: 44, borderWidth: 2, borderRadius: 16 },
  number: { fontVariant: ['tabular-nums'] },
  turn: { flex: 1, textAlign: 'center', fontWeight: '900' },
  hit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  line: { borderRadius: 4, flexShrink: 0 },
  box: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  dot: { position: 'absolute', backgroundColor: Colors.text },
  footer: { minHeight: 56, justifyContent: 'center', gap: 10 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#13232E88', padding: gutter },
  dialog: { width: '100%', maxWidth: 400, padding: gutter, gap: 16, backgroundColor: Colors.background, borderRadius: 24 },
});
