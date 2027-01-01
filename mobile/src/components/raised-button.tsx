import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { iconTiming } from '@/components/icons/motion';
import { ThemedText } from '@/components/themed-text';
import { themed } from '@/hooks/use-theme';

type Props = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  compact?: boolean;
  disabled?: boolean;
  children?: ReactNode;
};

export function RaisedButton({ label, onPress, secondary, compact, disabled, children }: Props) {
  const styles = useStyles();
  const depth = useSharedValue(0);
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: depth.get() }] }));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
      accessibilityState={{ disabled }} onPress={onPress}
      onPressIn={() => depth.set(withTiming(4, iconTiming(70)))}
      onPressOut={() => depth.set(withTiming(0, iconTiming(120)))}
      style={[styles.target, compact && styles.compactTarget]}>
      <View style={[styles.base, secondary && (compact ? styles.neutral : styles.tintEdge), disabled && styles.flat]} />
      <Animated.View style={[styles.face, compact && styles.compactFace, secondary && (compact ? styles.outline : styles.secondary), disabled && styles.neutral, face]}>
        {children ?? <ThemedText type="button" themeColor={disabled ? 'textSecondary' : secondary ? 'onSecondaryButton' : 'onButton'}
          style={styles.label}>{label}</ThemedText>}
      </Animated.View>
    </Pressable>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  target: { alignSelf: 'stretch', paddingBottom: 4 },
  base: { ...StyleSheet.absoluteFill, top: 4, backgroundColor: colors.buttonEdge, borderRadius: 16 },
  face: { minHeight: 52, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.button },
  compactTarget: { alignSelf: 'center' },
  compactFace: { width: 46, minHeight: 44, paddingHorizontal: 0, paddingVertical: 0 },
  tintEdge: { backgroundColor: colors.secondaryButtonEdge },
  secondary: { backgroundColor: colors.primaryTint, borderWidth: 2, borderColor: colors.secondaryButtonEdge },
  outline: { backgroundColor: colors.background, borderWidth: 2, borderColor: colors.border },
  neutral: { backgroundColor: colors.border, borderColor: colors.border },
  flat: { opacity: 0 },
  label: { fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase', textAlign: 'center' },
}));
