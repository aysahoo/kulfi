import { Pressable, StyleSheet, View } from 'react-native';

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
  const { cells } = board.words[game.word];
  const side = Math.floor((width - 4 * (size - 1)) / size);
  const square = { width: side, height: side, borderRadius: Math.round(side * 0.16) };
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
            const ink = active && !wrong ? Colors.onButton : wrong ? '#AC2434' : fixed || checked ? '#116447' : Colors.text;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: active }}
                accessibilityLabel={`Row ${row + 1}, column ${col + 1}, ${number ? 'number ' + number + ', ' : ''}${letter || 'blank'} ${status}`}
                onPress={() => select(i)}
                style={[styles.cell, square, fixed && styles.fixed, selected && styles.selected,
                  active && styles.active, wrong && styles.wrong]}>
                {number !== undefined && <ThemedText maxFontSizeMultiplier={1.1}
                  style={[styles.number, { color: active && !wrong ? Colors.onButton : Colors.textSecondary }]}>{number}</ThemedText>}
                <ThemedText maxFontSizeMultiplier={1.1} style={[styles.letter, { fontSize: side * 0.44, color: ink }]}>{letter}</ThemedText>
                {checked && !fixed && <View style={[styles.mark, { backgroundColor: wrong ? '#AC2434' : ink }]} />}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 4, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: 4 },
  block: { backgroundColor: '#DFE3E9' },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#C5CCD5', backgroundColor: Colors.onButton },
  fixed: { backgroundColor: '#E0F5EA', borderColor: '#B1E0C9' },
  selected: { backgroundColor: '#DBF0FF', borderColor: '#88C8F6' },
  active: { backgroundColor: '#0075C5', borderColor: '#0075C5' },
  wrong: { backgroundColor: '#FFE5E9', borderColor: '#DA6674' },
  mark: { position: 'absolute', bottom: 3, height: 3, width: 12, borderRadius: 2 },
  number: { position: 'absolute', top: 1, left: 4, fontSize: 10, fontWeight: '700' },
  letter: { fontWeight: '700', paddingTop: 4 },
});
