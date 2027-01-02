import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { iconTiming } from '@/components/icons/motion';
import { themed } from '@/hooks/use-theme';

export function ProgressBar({ count, total, label, tint }: { label: string; tint?: string; count: number; total: number }) {
  const styles = useStyles();
  const percent = useSharedValue(count * 100 / total);
  useEffect(() => {
    percent.set(withTiming(count * 100 / total, iconTiming(320)));
  }, [count, total, percent]);
  const fill = useAnimatedStyle(() => ({ width: `${percent.get()}%` }));
  return (
    <View style={[styles.track, tint ? { backgroundColor: tint } : null]} accessibilityRole="progressbar" accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: total, now: count }}>
      <Animated.View style={[styles.fill, fill]}><View style={styles.glint} /></Animated.View>
    </View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  track: { height: 16, backgroundColor: colors.border, borderRadius: 8 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 8, overflow: 'hidden' },
  glint: { marginHorizontal: 8, marginTop: 4, borderRadius: 2, height: 4, backgroundColor: colors.progressHighlight },
}));
