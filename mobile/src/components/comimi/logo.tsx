import { useFocusEffect } from 'expo-router';
import { useCallback, useContext, useRef } from 'react';
import { Pressable } from 'react-native';
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { LaunchVisible } from '@/components/launch-splash';

import { CloudMark } from './artwork';
import { duration } from './motion';

export function MiliyoLogo() {
  const firstFocusCovered = useRef(useContext(LaunchVisible));
  const reduced = useReducedMotion();
  const time = useSharedValue(duration);
  const replay = useCallback(() => {
    if (reduced) return;
    cancelAnimation(time);
    time.set(0);
    time.set(withTiming(duration, { duration: duration * 1000, easing: Easing.linear }));
  }, [reduced, time]);

  useFocusEffect(useCallback(() => {
    if (reduced || firstFocusCovered.current) time.set(duration);
    else replay();
    return () => {
      firstFocusCovered.current = false;
      cancelAnimation(time);
    };
  }, [reduced, replay, time]));

  return (
    <Pressable accessibilityRole="header" accessibilityLabel="Games"
      accessibilityHint={reduced ? undefined : 'Replay the cloud animation'}
      onPress={reduced ? undefined : replay}
      style={{ width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }}>
      <CloudMark time={time} />
    </Pressable>
  );
}
