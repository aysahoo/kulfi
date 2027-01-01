import { useEffect } from 'react';
import { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { iconMotion } from './icon-tokens';

export function iconTiming(duration: number) {
  return { duration, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System };
}

export function useIconPress(pressedScale = 0.92) {
  const scale = useSharedValue(1);

  return {
    style: useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] })),
    onPressIn: () => scale.set(withTiming(pressedScale, iconTiming(iconMotion.pressIn))),
    onPressOut: () => scale.set(withTiming(1, iconTiming(iconMotion.pressOut))),
  };
}

export function useIconMorph(active: boolean) {
  const progress = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    progress.set(withTiming(active ? 1 : 0, iconTiming(iconMotion.morph)));
  }, [active, progress]);
  return progress;
}
