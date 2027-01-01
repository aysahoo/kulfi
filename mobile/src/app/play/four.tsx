import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { GameHeader } from '@/components/game-header';
import { Icon } from '@/components/icons';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { columns, drop, newMatch, position, rematch, restoreMatch, rows, type Match, type Player } from '@/lib/four';
import { dropMotion, nextRelease } from '@/lib/four-motion';
import { gameStorage } from '@/lib/game-storage';

const storage = gameStorage<Match>('kulfi-four-v1');
const players = {
  1: { icon: 'heart', color: Colors.primary, ink: Colors.onSecondaryButton },
  2: { icon: 'star', color: Colors.sky, ink: Colors.accent },
} as const;
const pieceGap = 8;
const topDown = Array.from({ length: rows }, (_, i) => rows - i - 1);

// The board face sits above every moving piece. Only the circular openings show through.
function BoardFace({ side, padding, winning }: { side: number; padding: number; winning: Set<number> }) {
  const radius = (side - pieceGap) / 2;
  const width = columns * side;
  const height = rows * side;
  const face = useMemo(() => {
    let path = `M0 0H${width}V${height}H0Z`;
    for (let y = side / 2; y < height; y += side) {
      for (let x = side / 2; x < width; x += side) {
        path += `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`;
      }
    }
    return path;
  }, [height, radius, side, width]);

  return (
    <Svg width={width} height={height} pointerEvents="none" aria-hidden
      style={{ position: 'absolute', top: padding, left: padding }}>
      <Path d={face} fill={Colors.text} fillRule="evenodd" />
      {Array.from(winning, index => (
        <Circle key={index} cx={(index % columns + 0.5) * side} cy={(rows - Math.floor(index / columns) - 0.5) * side}
          r={radius + 1.5} fill="none" stroke={Colors.gold} strokeWidth={3} />
      ))}
    </Svg>
  );
}

function Piece({ player, size }: { player: Player; size: number }) {
  const { color, icon } = players[player];
  return (
    <View style={[styles.piece, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Icon name={icon} variant="filled" color={Colors.onButton} size={size * 0.65} />
    </View>
  );
}

function impact(won: boolean) {
  if (Platform.OS === 'web') return;
  const feedback = won
    ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync();
  void feedback.catch(() => {});
}

type Drop = { start: number; distance: number; won: boolean };

function BoardPiece({ player, size, motion }: {
  player: Player; size: number; motion?: Drop;
}) {
  // Capture only this piece's move. Later turns must not replay or interrupt it.
  const [move] = useState(motion);
  const offset = useSharedValue(move ? -move.distance : 0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() * (size + pieceGap) }] }));

  useEffect(() => {
    if (!move) return;
    const { fallMs, riseMs, reboundRows } = dropMotion(move.distance);
    const { won } = move;
    offset.set(withDelay(Math.max(0, move.start - performance.now()), withSequence(
      withTiming(0, { duration: fallMs, easing: Easing.in(Easing.quad) }, finished => {
        if (finished) scheduleOnRN(impact, won);
      }),
      withTiming(-reboundRows, { duration: riseMs, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: riseMs, easing: Easing.in(Easing.quad) }),
    )));
    return () => cancelAnimation(offset);
  }, [move, offset]);

  return (
    <Animated.View style={style}>
      <Piece player={player} size={size} />
    </Animated.View>
  );
}

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function FourInARow() {
  const [{ match, motion }, setGame] = useState<{ match: Match; motion?: Drop }>(() => ({
    match: restoreMatch(storage.load()),
  }));
  const releases = useRef(Array<number>(columns).fill(0));
  const current = useRef(match);
  const [restart, setRestart] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available = width - insets.left - insets.right;
  const boardHeight = height - insets.top - insets.bottom - 230;
  // Reserve the same inset on every edge, keeping 44 pt columns on narrow phones.
  const padding = Math.min(6, Math.max(0, (available - columns * 44 - 8) / 2));
  const gridWidth = available - 2 * padding;
  const preferred = Math.min(68, (gridWidth - 40) / columns, boardHeight / rows);
  const side = Math.floor(Math.min(gridWidth / columns, Math.max(44, preferred)));
  const { board, heights, turn, winning, winner, finished, last } = position(match);
  const canRestart = match.moves.length > 0 && !finished;
  const active = winner ?? turn;
  const draw = finished && !winner;

  function commit(next: Match, motion?: Drop) {
    if (!next.moves.length) releases.current.fill(0);
    current.current = next;
    setTemporary(!storage.save(next));
    setGame({ match: next, motion });
  }

  function play(col: number, now: number) {
    const next = drop(current.current, col);
    if (next === current.current) return;
    const result = position(next);
    const won = !!result.winner;
    if (reduced) {
      commit(next);
      impact(won);
      return;
    }
    const distance = rows + 1 - result.heights[col];
    const start = Math.max(now, releases.current[col]);
    releases.current[col] = nextRelease(start, distance);
    commit(next, { start, distance, won });
  }

  return (
    <SafeAreaView style={styles.page}>
      <GameHeader title="Four in a Row" onBack={leave}>
        <RaisedButton compact secondary label="Restart match" disabled={!canRestart} onPress={() => setRestart(true)}>
          <Icon name="restart" color={canRestart ? Colors.accent : Colors.iconMuted} />
        </RaisedButton>
      </GameHeader>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.status} accessible accessibilityLiveRegion="polite">
          {!draw && <Piece player={active} size={32} />}
          <ThemedText type="button" style={[styles.label, !draw && { color: players[active].ink }]}>
            {winner ? `Player ${winner} wins!` : draw ? 'It’s a draw!' : `Player ${turn}’s turn`}
          </ThemedText>
        </View>
        <View style={styles.playArea}>
          <View style={[styles.board, { padding }]}>
            {heights.map((count, col) => {
              const disabled = finished || count === rows;
              const pieces = Array.from({ length: count }, (_, row) => {
                const id = board[row * columns + col];
                return id && players[id].icon;
              }).join(', ');
              return (
                <Pressable key={col} accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }}
                  accessibilityLabel={`Column ${col + 1}, ${count ? 'bottom to top: ' + pieces : 'empty'}${count === rows ? ', full' : ''}`}
                  accessibilityHint={disabled ? undefined : `Drop a ${players[turn].icon} for Player ${turn}`}
                  onPress={() => play(col, performance.now())}
                  style={{ width: side, overflow: 'hidden' }}>
                  {topDown.map(row => {
                    const index = row * columns + col;
                    const player = board[index];
                    const size = side - pieceGap;
                    return (
                      <View key={row} style={[styles.cell, { height: side }]}>
                        <View style={[styles.socket, { width: size, height: size, borderRadius: size / 2 }]} />
                        {player && (
                          <BoardPiece player={player} size={size}
                            motion={last === index ? motion : undefined} />
                        )}
                      </View>
                    );
                  })}
                </Pressable>
              );
            })}
            <BoardFace side={side} padding={padding} winning={winning} />
          </View>
        </View>
        <View style={styles.footer}>
          {finished ? (
            <RaisedButton label="Rematch" onPress={() => commit(rematch(match))} />
          ) : !match.moves.length && (
            <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
              Tap a column to drop a piece. Line up four to win.
            </ThemedText>
          )}
          {temporary && <ThemedText type="small" style={styles.center}>Progress will last for this session only.</ThemedText>}
        </View>
      </ScrollView>
      <Modal transparent visible={restart} animationType={reduced ? 'none' : 'fade'} onRequestClose={() => setRestart(false)}>
        <View style={styles.overlay}>
          <ScrollView style={styles.dialog} contentContainerStyle={styles.dialogBody} accessibilityViewIsModal
            onAccessibilityEscape={() => setRestart(false)}>
            <ThemedText type="pageTitle">Restart match?</ThemedText>
            <ThemedText themeColor="textSecondary">This clears all the pieces.</ThemedText>
            <RaisedButton secondary label="Restart" onPress={() => { commit(newMatch(match.starter)); setRestart(false); }} />
            <RaisedButton label="Keep playing" onPress={() => setRestart(false)} />
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 20, gap: 16 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32, paddingHorizontal: 20 },
  label: { flexShrink: 1, textAlign: 'center', fontWeight: '900' },
  playArea: { flexGrow: 1, justifyContent: 'center' },
  board: { flexDirection: 'row', backgroundColor: Colors.text, borderRadius: 22, overflow: 'hidden' },
  cell: { alignItems: 'center', justifyContent: 'center' },
  socket: { position: 'absolute', backgroundColor: Colors.backgroundElement, borderTopWidth: 4, borderColor: Colors.line },
  piece: { alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  footer: { width: '100%', maxWidth: 520, paddingHorizontal: 20, minHeight: 56, justifyContent: 'center', gap: 8 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.scrim, padding: 20 },
  dialog: { flexGrow: 0, width: '100%', maxWidth: 400, backgroundColor: Colors.background, borderRadius: 24 },
  dialogBody: { padding: 20, gap: 16 },
});
