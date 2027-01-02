import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { themed, useTheme } from '@/hooks/use-theme';
import type { Action } from '@/lib/crossword/engine';

const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

type KeyHint = { color: string; label: string };

export function CrosswordKeyboard({ act, hints }: {
  act: (action: Action) => void;
  hints?: Record<string, KeyHint>;
}) {
  const colors = useTheme();
  const styles = useStyles();
  const { height, width } = useWindowDimensions();
  const compact = height < 640;
  return (
    <View style={[styles.keyboard, compact && styles.compact]}>
      {rows.map((keys, index) => (
        <View key={keys} style={[styles.row, compact && styles.shortRow]}>
          {index === 2 && <View style={styles.wide} />}
          {keys.split('').map(letter => (
            <Pressable key={letter} accessibilityRole="button" accessibilityLabel={letter} accessibilityHint={hints?.[letter]?.label}
              onPress={() => act({ type: 'type', letter })} style={styles.target}>
              {({ pressed }) => (
                <View style={[styles.key, hints?.[letter] && { backgroundColor: hints[letter].color }, pressed && styles.pressed]}>
                  <ThemedText maxFontSizeMultiplier={width < 350 ? 1.1 : 1.3} style={styles.letter}>{letter}</ThemedText>
                </View>
              )}
            </Pressable>
          ))}
          {index === 2 && (
            <Pressable accessibilityLabel="Backspace" accessibilityRole="button" onPress={() => act({ type: 'erase' })}
              style={styles.wide}>
              {({ pressed }) => (
                <View style={[styles.key, styles.erase, pressed && styles.pressed]}>
                  <Icon name="backspace" color={colors.text} size={24} />
                </View>
              )}
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  keyboard: {
    gap: 6, paddingHorizontal: 6, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.backgroundElement,
  },
  compact: { paddingVertical: 6, gap: 4 },
  row: { height: 46, flexDirection: 'row', justifyContent: 'center' },
  shortRow: { height: 44 },
  // Keep the entire slot tappable, including the space between key faces.
  target: { width: '10%' },
  wide: { width: '15%' },
  key: {
    marginHorizontal: 2, flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background,
    borderRadius: 10, borderWidth: 1, borderColor: colors.line, borderBottomWidth: 4,
  },
  letter: { fontSize: 19, fontWeight: '900' },
  erase: { backgroundColor: colors.backgroundSelected },
  pressed: { backgroundColor: colors.backgroundSelected, borderColor: colors.accent, transform: [{ translateY: 3 }] },
}));
