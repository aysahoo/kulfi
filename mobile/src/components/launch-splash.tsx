import { useQuery } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import {
  PebbleAssemblyArtwork, pebbleAssemblyDuration,
} from '@/components/pebble-assembly';
import { defaultSplash, SplashArtwork } from '@/components/splash-artwork';
import { appIconQueryOptions, getAppIconImage } from '@/lib/app-icons';

export function LaunchSplash({ ready, onFinish }: { ready: boolean; onFinish: () => void }) {
  const icon = useQuery({ ...appIconQueryOptions, retry: false });
  const [iconLookupTimedOut, setIconLookupTimedOut] = useState(false);
  const [laidOut, setLaidOut] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [playbackFinished, setPlaybackFinished] = useState(false);
  const iconName = iconLookupTimedOut ? 'default' : icon.data?.name ?? (icon.isPending ? null : 'default');
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);
  const opacity = useSharedValue(1);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  useEffect(() => {
    if (!icon.isPending) return;

    // A launcher icon lookup should not hold the native launch screen indefinitely.
    const timer = setTimeout(() => setIconLookupTimedOut(true), 250);
    return () => clearTimeout(timer);
  }, [icon.isPending]);

  useEffect(() => {
    if (!laidOut || !imageReady || iconName === null) return;
    SplashScreen.hide();

    if (reduceMotion || iconName !== 'default') {
      const timer = setTimeout(() => setPlaybackFinished(true), 220);
      return () => clearTimeout(timer);
    }

    progress.set(withTiming(1, {
      duration: pebbleAssemblyDuration,
      easing: Easing.inOut(Easing.sin),
    }, (finished) => {
      if (finished) scheduleOnRN(setPlaybackFinished, true);
    }));
    return () => cancelAnimation(progress);
  }, [iconName, imageReady, laidOut, progress, reduceMotion]);

  useEffect(() => {
    if (!ready || !playbackFinished) return;

    if (reduceMotion) {
      onFinish();
      return;
    }

    opacity.set(withTiming(0, { duration: 160 }, (finished) => {
      if (finished) scheduleOnRN(onFinish);
    }));
    return () => cancelAnimation(opacity);
  }, [onFinish, opacity, playbackFinished, ready, reduceMotion]);

  return (
    <Animated.View style={[styles.cover, fadeStyle]} onLayout={() => setLaidOut(true)} accessibilityViewIsModal>
      {iconName === 'default' && (
        <PebbleAssemblyArtwork
          iconSize={defaultSplash.iconSize}
          progress={progress}
          reduceMotion={reduceMotion}
          onImageSettled={() => setImageReady(true)}
        />
      )}
      {iconName !== null && iconName !== 'default' && (
        <SplashArtwork
          image={getAppIconImage(iconName)}
          iconSize={defaultSplash.iconSize}
          backgroundColor={defaultSplash.backgroundColor}
          onImageSettled={() => setImageReady(true)}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, backgroundColor: defaultSplash.backgroundColor },
});
