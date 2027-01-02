import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState, Platform } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedProps,
  useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import type { Flame } from '@/lib/streak-rewards';

import { corePath, flamePath } from './flame-path';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function StreakFlame({ flame, size }: { flame: Flame; size: number }) {
  const colors = useTheme();
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);

  useFocusEffect(useCallback(() => {
    progress.set(0);
    if (reduced) return;
    function syncMotion(state: string) {
      if (state !== 'active') {
        cancelAnimation(progress);
        return;
      }
      progress.set(0);
      progress.set(withRepeat(withTiming(1, { duration: 4800, easing: Easing.linear }), -1));
    }

    syncMotion(AppState.currentState ?? 'active');
    const subscription = AppState.addEventListener('change', syncMotion);
    return () => {
      subscription.remove();
      cancelAnimation(progress);
    };
  }, [progress, reduced]));

  const outer = useAnimatedProps(() => ({ d: flamePath(progress.get()) }));
  const inner = useAnimatedProps(() => ({ d: corePath(progress.get()) }));

  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" pointerEvents="none" accessible={Platform.OS === 'web' ? undefined : false} aria-hidden>
      <AnimatedPath animatedProps={outer} fill={colors[flame.shell]} />
      <AnimatedPath animatedProps={inner} fill={colors[flame.core]} />
    </Svg>
  );
}
