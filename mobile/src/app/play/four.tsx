import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { GameHeader } from '@/components/game-header';
import { Icon } from '@/components/icons';
import { iconShapes } from '@/components/icons/shapes';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { WinConfetti } from '@/components/win-confetti';
import { themed, useTheme } from '@/hooks/use-theme';
import { columns, drop, newMatch, position, rematch, restoreMatch, rows, type Match, type Player } from '@/lib/four';
import { dropMotion, nextRelease } from '@/lib/four-motion';
import { gameStorage } from '@/lib/game-storage';

const storage = gameStorage<Match>('kulfi-four-v1');
const usePlayers = themed(colors => ({
  1: { icon: 'heart', color: colors.primary, ink: colors.onSecondaryButton },
  2: { icon: 'star', color: colors.sky, ink: colors.accent },
} as const));
const pieceGap = 8;
const topDown = Array.from({ length: rows }, (_, i) => rows - i - 1);

// The board face sits above every moving piece. Only the circular openings show through.
function BoardFace({ side, padding }: { side: number; padding: number }) {
  const colors = useTheme();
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
      <Path d={face} fill={colors.boardFace} fillRule="evenodd" />
    </Svg>
  );
}

function WinningLine({ side, padding, player, winning, last, animate }: {
  side: number; padding: number; player: Player; winning: Set<number>; last: number; animate: boolean;
}) {
  const colors = useTheme();
  const players = usePlayers();
  const styles = useStyles();
  const { icon, color } = players[player];
  const size = side - pieceGap;
  const symbol = size * 0.65;
  const x = (index: number) => (index % columns + 0.5) * side;
  const y = (index: number) => (rows - Math.floor(index / columns) - 0.5) * side;
  const cells = Array.from(winning);

  // Every winning run passes through the last piece, including simultaneous wins.
  return (
    <Animated.View pointerEvents="none" style={styles.result} entering={animate ? FadeIn.duration(180) : undefined}>
      <Svg width={columns * side} height={rows * side} aria-hidden>
        <Rect width="100%" height="100%" fill={colors.boardFace} opacity={0.52} />
        {cells.map(index => index !== last && (
          <Line key={index} x1={x(last)} y1={y(last)} x2={x(index)} y2={y(index)}
            stroke={color} strokeWidth={size} strokeLinecap="round" />
        ))}
        {cells.map(index => (
          <Path key={index} d={iconShapes[icon].filled} fill={colors.onButton}
            transform={`translate(${x(index) - symbol / 2} ${y(index) - symbol / 2}) scale(${symbol / 20})`} />
        ))}
      </Svg>
      {animate && (
        <WinConfetti origins={cells.map(index => ({ x: x(index) + padding, y: y(index) + padding }))} />
      )}
    </Animated.View>
  );
}

function Piece({ player, size }: { player: Player; size: number }) {
  const colors = useTheme();
  const players = usePlayers();
  const styles = useStyles();
  const { color, icon } = players[player];
  return (
    <View style={[styles.piece, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Icon name={icon} variant="filled" color={colors.onButton} size={size * 0.65} />
    </View>
  );
}

function impact(won: boolean) {
  if (Platform.OS === 'web') return;
  const feedback = won
    ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync();
  void feedback.catch(() => {});
}

type Drop = { start: number; distance: number; won: boolean; onSettled?: () => void };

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
    const { won, onSettled } = move;
    offset.set(withDelay(Math.max(0, move.start - performance.now()), withSequence(
      withTiming(0, { duration: fallMs, easing: Easing.in(Easing.quad) }, finished => {
        if (finished) scheduleOnRN(impact, won);
      }),
      withTiming(-reboundRows, { duration: riseMs, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: riseMs, easing: Easing.in(Easing.quad) }, finished => {
        if (finished && onSettled) scheduleOnRN(onSettled);
      }),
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
  const colors = useTheme();
  const players = usePlayers();
  const styles = useStyles();
  const [{ match, motion }, setGame] = useState<{ match: Match; motion?: Drop }>(() => ({
    match: restoreMatch(storage.load()),
  }));
  const releases = useRef(Array<number>(columns).fill(0));
  const current = useRef(match);
  const [settled, setSettled] = useState<Match | null>(null);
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
  const showWin = winner && (!motion || reduced || settled === match);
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
    commit(next, {
      start, distance, won,
      onSettled: won ? () => setSettled(next) : undefined,
    });
  }

  return (
    <SafeAreaView style={styles.page}>
      <GameHeader title="Four in a Row" onBack={leave}>
        <RaisedButton compact secondary label="Restart match" disabled={!canRestart} onPress={() => setRestart(true)}>
          <Icon name="restart" color={canRestart ? colors.accent : colors.iconMuted} />
        </RaisedButton>
      </GameHeader>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.status} accessible accessibilityLiveRegion="polite">
          {!draw && <Piece player={active} size={32} />}
          <ThemedText type={showWin ? 'pageTitle' : 'button'} style={[styles.label, !draw && { color: players[active].ink }]}>
            {showWin ? `Player ${winner} wins!` : draw ? 'It’s a draw!' : `Player ${active}’s turn`}
          </ThemedText>
        </View>
        <View style={styles.playArea}>
          <View style={[styles.board, { padding }]}>
            {heights.map((count, col) => {
              const disabled = finished || count === rows;
              const pieces = Array.from({ length: count }, (_, row) => {
                const id = board[row * columns + col];
                if (!id) return '';
                const highlighted = showWin && winning.has(row * columns + col);
                return highlighted ? `winning ${players[id].icon}` : players[id].icon;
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
            <BoardFace side={side} padding={padding} />
            {showWin && (
              <WinningLine side={side} padding={padding} player={winner} winning={winning} last={last} animate={!!motion && !reduced} />
            )}
          </View>
        </View>
        <View style={styles.footer}>
          {showWin || draw ? (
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

const useStyles = themed(colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 20, gap: 16 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32, paddingHorizontal: 20 },
  label: { flexShrink: 1, textAlign: 'center', fontWeight: '900' },
  playArea: { flexGrow: 1, justifyContent: 'center' },
  board: { flexDirection: 'row', backgroundColor: colors.boardFace, borderRadius: 22, overflow: 'hidden' },
  result: { ...StyleSheet.absoluteFill, justifyContent: 'center', alignItems: 'center' },
  cell: { alignItems: 'center', justifyContent: 'center' },
  socket: { position: 'absolute', backgroundColor: colors.backgroundElement, borderTopWidth: 4, borderColor: colors.line },
  piece: { alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  footer: { width: '100%', maxWidth: 520, paddingHorizontal: 20, minHeight: 56, justifyContent: 'center', gap: 8 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.scrim, padding: 20 },
  dialog: { flexGrow: 0, width: '100%', maxWidth: 400, backgroundColor: colors.background, borderRadius: 24 },
  dialogBody: { padding: 20, gap: 16 },
}));
