import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { LetterTile } from '@/components/letter-tile';
import { ThemedText } from '@/components/themed-text';
import { themed, useTheme } from '@/hooks/use-theme';
import { type Board, type Game, size } from '@/lib/crossword/engine';

type Props = {
  board: Board;
  game: Game;
  locked: Set<number>;
  width: number;
  select: (cell: number) => void;
};

const useTiles = themed(colors => ({
  empty: { face: colors.background, edge: colors.border, ink: colors.text, outlined: true },
  selected: { face: colors.backgroundSelected, edge: colors.selectionEdge, ink: colors.text, outlined: true },
  active: { face: colors.activeBlue, edge: colors.activeEdge, ink: colors.onButton },
  correct: { face: colors.successTile, edge: colors.successEdge, ink: colors.success },
  wrong: { face: colors.errorTint, edge: colors.errorBorder, ink: colors.error },
}));

export function CrosswordGrid({ board, game, locked, width, select }: Props) {
  const colors = useTheme();
  const tiles = useTiles();
  const styles = useStyles();
  const reduced = useReducedMotion();
  const { cells } = board.words[game.word];
  const gap = width < 300 ? 5 : 8;
  const side = Math.floor((width - gap * (size - 1)) / size);
  // Anchor numbers to the square so changes in the face border never move them.
  const numberInset = side < 50
    ? { top: 3, left: 6, fontSize: 9, lineHeight: 10 }
    : { top: Math.round(side * 0.1), left: Math.round(side * 0.16) };
  const square = { width: side, height: side, borderRadius: Math.round(side * 0.23) };
  return (
    <View style={{ gap, alignSelf: 'center' }}>
      {Array.from({ length: size }, (_, row) => (
        <View key={row} style={{ gap, flexDirection: 'row' }}>
          {Array.from({ length: size }, (_, col) => {
            const i = row * size + col;
            if (board.solution[i] === '.') return <View key={i} style={[square, styles.block]} />;
            const active = i === game.cell;
            const selected = cells.includes(i);
            const letter = game.letters[i];
            const checked = game.checked && selected && !!letter;
            const wrong = checked && letter !== board.solution[i];
            const fixed = locked.has(i);
            const number = board.numbers.get(i);
            const status = fixed ? 'solved' : wrong ? 'incorrect' : checked ? 'correct' : '';
            const tile = wrong ? tiles.wrong : active ? tiles.active : fixed || checked ? tiles.correct :
              selected ? tiles.selected : tiles.empty;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: active }}
                accessibilityLabel={`Row ${row + 1}, column ${col + 1}, ${number ? 'number ' + number + ', ' : ''}${letter || 'blank'} ${status}`}
                onPress={() => select(i)}>
                {({ pressed }) => (
                  <Animated.View style={!reduced && {
                    transform: [{ scale: pressed ? 0.96 : 1 }],
                    transitionProperty: 'transform', transitionDuration: pressed ? 65 : 105,
                  }}>
                    <LetterTile side={side} letter={letter} {...tile} numberedGrid duration={reduced ? 0 : 105} />
                    {number !== undefined && (
                      <ThemedText maxFontSizeMultiplier={1.1} style={[styles.number, numberInset, {
                        color: tile === tiles.active || tile === tiles.correct ? tile.ink : colors.textSecondary,
                      }]}>{number}</ThemedText>
                    )}
                  </Animated.View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  block: { backgroundColor: colors.border },
  number: { position: 'absolute', fontSize: 10, lineHeight: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
}));
