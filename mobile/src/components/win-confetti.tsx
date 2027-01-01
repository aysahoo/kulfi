import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, type SharedValue, useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors } from '@/constants/theme';

const colors = [Colors.gold, Colors.primary, Colors.sky];
const fleckCount = 24;

function Fleck({ index, progress, x, y }: {
  index: number; progress: SharedValue<number>; x: number; y: number;
}) {
  const direction = index % 2 ? 1 : -1;
  const drift = direction * (22 + (index * 17) % 42);
  const lift = 28 + (index * 17) % 44;
  const motion = useAnimatedStyle(() => {
    const t = progress.get();
    // Keep the initial pop quick, then let the flecks float down.
    const rise = Math.min(1, t / 0.2);
    const fall = Math.max(0, (t - 0.2) / 0.8);
    return {
      opacity: Math.min(1, t * 16, (1 - t) * 3),
      transform: [
        { translateX: drift * (0.35 * rise + 0.65 * t) },
        { translateY: -lift * rise * (2 - rise) + (lift + 24) * fall * fall },
        { rotate: `${index * 53 + direction * 300 * t}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.fleck, { left: x - 2, top: y - 4, backgroundColor: colors[index % 3] }, motion]} />
  );
}

export function WinConfetti({ origins }: { origins: { x: number; y: number }[] }) {
  const progress = useSharedValue(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    progress.set(withTiming(1, { duration: 1500, easing: Easing.linear }, finished => {
      if (finished) scheduleOnRN(setDone, true);
    }));
    return () => cancelAnimation(progress);
  }, [progress]);

  if (done) return null;
  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      {Array.from({ length: fleckCount }, (_, i) => (
        <Fleck key={i} index={i} progress={progress} {...origins[Math.floor(i * origins.length / fleckCount)]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fleck: { position: 'absolute', width: 4, height: 8, borderRadius: 1.5 },
});
