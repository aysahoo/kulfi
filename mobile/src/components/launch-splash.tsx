import { useQuery } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { createContext, useContext, useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { MiliyoArtwork } from '@/components/comimi/artwork';
import { duration } from '@/components/comimi/motion';
import { AppearanceContext } from '@/hooks/use-theme';
import { defaultSplash, SplashArtwork } from '@/components/splash-artwork';
import { appIconQueryOptions, getAppIconImage } from '@/lib/app-icons';

export const LaunchVisible = createContext(false);

export function MiliyoSplash({ time }: { time: SharedValue<number> }) {
  const appearance = useContext(AppearanceContext);
  const { width, height } = useWindowDimensions();
  return (
    <View style={styles.cover} accessible accessibilityLabel="Miliyo" accessibilityRole="image">
      <AppearanceContext value={{ ...appearance, dark: true }}>
        <MiliyoArtwork time={time} width={Math.min(310, width * 0.75, height * 1.5)} />
      </AppearanceContext>
    </View>
  );
}

export function LaunchSplash({ ready, onFinish }: { ready: boolean; onFinish: () => void }) {
  const icon = useQuery({ ...appIconQueryOptions, retry: false });
  const [iconLookupTimedOut, setIconLookupTimedOut] = useState(false);
  const [laidOut, setLaidOut] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  const [playbackFinished, setPlaybackFinished] = useState(false);
  const iconName = iconLookupTimedOut ? 'default' : icon.data?.name ?? (icon.isPending ? null : 'default');
  const reduceMotion = useReducedMotion();
  const time = useSharedValue(reduceMotion ? duration : 0);
  const opacity = useSharedValue(1);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  useEffect(() => {
    if (!icon.isPending) return;

    // A launcher icon lookup should not hold the native launch screen indefinitely.
    const timer = setTimeout(() => setIconLookupTimedOut(true), 250);
    return () => clearTimeout(timer);
  }, [icon.isPending]);

  useEffect(() => {
    if (!laidOut || iconName === null || (iconName !== 'default' && !imageReady)) return;
    SplashScreen.hide();

    if (reduceMotion || iconName !== 'default') {
      const timer = setTimeout(() => setPlaybackFinished(true), 220);
      return () => clearTimeout(timer);
    }

    time.set(withTiming(duration, {
      duration: duration * 1000,
      easing: Easing.linear,
    }, (finished) => {
      if (finished) scheduleOnRN(setPlaybackFinished, true);
    }));
    return () => cancelAnimation(time);
  }, [iconName, imageReady, laidOut, time, reduceMotion]);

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
      {iconName === 'default' && <MiliyoSplash time={time} />}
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
  cover: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: defaultSplash.backgroundColor },
});
