import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import type { Action } from '@/lib/crossword/engine';

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function CrosswordKeyboard({ act }: { act: (action: Action) => void }) {
  return (
    <View style={styles.keyboard}>
      {rows.map((keys, index) => (
        <View key={keys} style={[styles.row, index === 1 && styles.middle]}>
          {index === 2 && <View style={styles.wide} />}
          {keys.split('').map(letter => (
            <Pressable key={letter} accessibilityRole="button" accessibilityLabel={letter}
              onPress={() => act({ type: 'type', letter })}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}>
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
  row: { flexDirection: 'row', gap: 4 },
  middle: { marginHorizontal: '5%' },
  key: {
    flex: 1, height: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.onButton,
    borderRadius: 7, borderBottomColor: '#B9BFC9', borderBottomWidth: 1.5,
  },
  letter: { fontSize: 19, fontWeight: '600' },
  wide: { flex: 1.5 },
  erase: { backgroundColor: '#C9CFD8' },
  pressed: { backgroundColor: '#95D4FF', transform: [{ scale: 0.94 }] },
});
