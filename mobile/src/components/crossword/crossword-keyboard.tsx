import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import type { Action } from '@/lib/crossword/engine';

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

type KeyHint = { color: string; label: string };

export function CrosswordKeyboard({ act, hints }: {
  act: (action: Action) => void;
  hints?: Record<string, KeyHint>;
}) {
  const { height } = useWindowDimensions();
  return (
    <View style={[styles.keyboard, height < 640 && styles.compact]}>
      {rows.map((keys, index) => (
        <View key={keys} style={[styles.row, index === 1 && styles.middle]}>
          {index === 2 && <View style={styles.wide} />}
          {keys.split('').map(letter => (
            <Pressable key={letter} accessibilityRole="button" accessibilityLabel={letter} accessibilityHint={hints?.[letter]?.label}
              onPress={() => act({ type: 'type', letter })}
              style={({ pressed }) => [styles.key, hints?.[letter] && { backgroundColor: hints[letter].color }, pressed && styles.pressed]}>
              <ThemedText maxFontSizeMultiplier={1.3} style={styles.letter}>{letter}</ThemedText>
            </Pressable>
          ))}
          {index === 2 && (
            <Pressable accessibilityLabel="Backspace" accessibilityRole="button" onPress={() => act({ type: 'erase' })}
              style={({ pressed }) => [styles.key, styles.wide, styles.erase, pressed && styles.pressed]}>
              <Icon name="backspace" color={Colors.text} size={24} />
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keyboard: { gap: 7, paddingHorizontal: 6, paddingVertical: 10 },
  compact: { paddingVertical: 6, gap: 4 },
  row: { flexDirection: 'row', gap: 4 },
  middle: { marginHorizontal: '5%' },
  key: {
    flex: 1, height: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background,
    borderRadius: 10, borderWidth: 1, borderColor: Colors.line, borderBottomWidth: 4,
  },
  letter: { fontSize: 19, fontWeight: '900' },
  wide: { flex: 1.5 },
  erase: { backgroundColor: Colors.backgroundSelected },
  pressed: { backgroundColor: Colors.backgroundSelected, borderColor: Colors.sky, transform: [{ translateY: 3 }] },
});
