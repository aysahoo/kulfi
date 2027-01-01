import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

type Props = {
  side: number;
  letter?: string;
  face: string;
  edge: string;
  ink: string;
  outlined?: boolean;
  duration: number;
  numberedGrid?: boolean;
  children?: ReactNode;
};

export function LetterTile({ side, letter, face, edge, ink, outlined, duration, numberedGrid, children }: Props) {
  const borderRadius = Math.round(side * 0.23);
  const transition = duration > 0 && {
    transitionProperty: ['backgroundColor', 'borderColor'],
    transitionDuration: duration,
    transitionTimingFunction: 'ease-out' as const,
  };

  return (
    <View style={{ width: side, height: side }}>
      <Animated.View style={[styles.base, { borderRadius, backgroundColor: edge }, transition]} />
      <Animated.View style={[styles.face, {
        borderRadius, backgroundColor: face, borderColor: edge, borderWidth: outlined ? 2 : 0,
      }, transition]}>
        {children}
        <ThemedText maxFontSizeMultiplier={numberedGrid ? 1.1 : 1.15} style={[styles.letter, {
          color: ink, fontSize: side * (numberedGrid ? 0.44 : 0.5),
          lineHeight: side * (numberedGrid ? 0.56 : 0.64), paddingTop: numberedGrid ? (side < 50 ? 6 : 4) : 0,
        }]}>{letter}</ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { ...StyleSheet.absoluteFill, top: 4 },
  face: { flex: 1, marginBottom: 4, alignItems: 'center', justifyContent: 'center' },
  letter: { alignSelf: 'stretch', textAlign: 'center', fontWeight: '900' },
});
