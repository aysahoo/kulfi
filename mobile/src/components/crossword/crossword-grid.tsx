import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { type Board, type Game, size } from '@/lib/crossword/engine';

type Props = {
  board: Board;
  game: Game;
  locked: Set<number>;
  width: number;
  select: (cell: number) => void;
};

export function CrosswordGrid({ board, game, locked, width, select }: Props) {
  const reduced = useReducedMotion();
  const { cells } = board.words[game.word];
  const side = Math.floor((width - 5 * (size - 1)) / size);
  const square = { width: side, height: side, borderRadius: 12 };
  return (
    <View style={styles.grid}>
      {Array.from({ length: size }, (_, row) => (
        <View key={row} style={styles.row}>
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
            const ink = active && !wrong ? Colors.background : wrong ? Colors.error : fixed || checked ? Colors.success : Colors.text;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: active }}
                accessibilityLabel={`Row ${row + 1}, column ${col + 1}, ${number ? 'number ' + number + ', ' : ''}${letter || 'blank'} ${status}`}
                onPress={() => select(i)}>
                {({ pressed }) => (
                  <Animated.View style={[styles.cell, square, selected && styles.selected,
                    (fixed || checked) && styles.fixed, active && styles.active, wrong && styles.wrong,
                    !reduced && {
                      transform: [{ scale: pressed ? 0.96 : 1 }],
                      transitionProperty: ['transform', 'borderColor', 'backgroundColor'],
                      transitionDuration: pressed ? 65 : 105, transitionTimingFunction: 'ease-out',
                    }]}>
                    {number !== undefined && <ThemedText maxFontSizeMultiplier={1.1}
                      style={[styles.number, { color: active && !wrong ? Colors.background : Colors.textSecondary }]}>{number}</ThemedText>}
                    <ThemedText maxFontSizeMultiplier={1.1} style={[styles.letter, { fontSize: side * 0.44, lineHeight: side * 0.56, color: ink }]}>{letter}</ThemedText>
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

const styles = StyleSheet.create({
  grid: { gap: 5, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: 5 },
  block: { backgroundColor: Colors.border },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderBottomWidth: 4, borderColor: Colors.border, backgroundColor: Colors.background },
  fixed: { backgroundColor: Colors.successTint, borderColor: Colors.successBorder },
  selected: { backgroundColor: Colors.backgroundSelected, borderColor: Colors.selectionEdge },
  active: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  wrong: { backgroundColor: Colors.errorTint, borderColor: Colors.errorBorder },
  number: { position: 'absolute', top: 1, left: 4, fontSize: 10, lineHeight: 12, fontWeight: '700' },
  letter: { fontWeight: '900', paddingTop: 4 },
});
