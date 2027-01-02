import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Keyframe, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import type { useGamePause } from '@/hooks/use-game-pause';
import { themed, usePlayers } from '@/hooks/use-theme';

type Props = {
  pause: ReturnType<typeof useGamePause>;
  turn: string;
  player: 1 | 2;
  restart?: () => void;
};

const entrance = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.96 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(160);

export function GamePause({ pause, turn, player, restart }: Props) {
  const styles = useStyles();
  const { ink } = usePlayers()[player];
  const reduced = useReducedMotion();
  if (!pause.paused) return null;

  return (
    <Modal transparent visible onRequestClose={pause.resume}
      animationType={Platform.OS === 'web' && !reduced ? 'fade' : 'none'}>
      <SafeAreaView style={styles.overlay}>
        <Animated.View style={styles.dialog} entering={reduced || Platform.OS === 'web' ? undefined : entrance}
          accessibilityViewIsModal onAccessibilityEscape={pause.resume}>
          <ScrollView contentContainerStyle={styles.body}>
            <View style={styles.heading}>
              <ThemedText type="pageTitle" accessibilityRole="header" accessibilityLabel={`Game paused. ${turn}`}
                style={[styles.center, { color: ink }]}>{turn}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.warning}>
                {restart ? 'Starting over or leaving clears this match.' : 'Leaving resets this puzzle.'}
              </ThemedText>
            </View>
            <View style={styles.actions}>
              <RaisedButton label="Resume" onPress={pause.resume} />
              {restart && <RaisedButton secondary label="Start new game" onPress={() => { restart(); pause.resume(); }} />}
            </View>
            <Pressable accessibilityRole="button" onPress={pause.leave}
              style={({ pressed }) => [styles.exit, pressed && styles.pressed]}>
              <ThemedText type="button" themeColor="textSecondary" style={styles.center}>Leave game</ThemedText>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.scrim, padding: 24 },
  dialog: {
    width: '100%', maxWidth: 344, maxHeight: '100%', backgroundColor: colors.background,
    borderRadius: 24, overflow: 'hidden',
  },
  body: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 12, gap: 8 },
  heading: { gap: 8, marginBottom: 12 },
  warning: { textAlign: 'center', paddingHorizontal: 8 },
  actions: { gap: 12 },
  center: { textAlign: 'center' },
  exit: { minHeight: 44, justifyContent: 'center' },
  pressed: { opacity: 0.7 },
}));
