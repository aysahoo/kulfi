import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, type SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, Image as SvgImage, LinearGradient, Mask, Rect, Stop } from 'react-native-svg';

import { Icon } from '@/components/icons';
import { defaultSplash } from '@/components/splash-artwork';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export type Spark = {
  x: number;
  y: number;
  size: number;
  start: number;
  shape: 'star' | 'line' | 'heart';
  color?: string;
};

export function SplashSpark({
  spark,
  iconSize,
  progress,
  duration,
}: {
  spark: Spark;
  iconSize: number;
  progress: SharedValue<number>;
  duration: number;
}) {
  const { x, y, size, shape, start, color } = spark;
  const direction = shape === 'line' ? Math.atan2(y, x) * 180 / Math.PI : 0;
  const sparkStyle = useAnimatedStyle(() => {
    const time = progress.get();
    const phase = interpolate(time, [start, start + duration], [0, 1], 'clamp');
    const travel = 0.38 + phase * 0.62;
    const pulse = interpolate(time, [start, start + duration * 0.31, start + duration], [0, 1, 0], 'clamp');
    const lift = shape === 'heart' ? Math.sin(phase * Math.PI) * iconSize * 0.12 : 0;
    const rotation = shape === 'heart' ? x * 18 * phase : direction;
    return {
      opacity: pulse,
      transform: [
        { translateX: x * iconSize * travel - size / 2 },
        { translateY: y * iconSize * travel - size / 2 - lift },
        { rotate: `${rotation}deg` },
        { scale: 0.55 + pulse * 0.45 },
      ],
    };
  });

  return (
    <Animated.View style={[styles.spark, { width: size, height: size }, sparkStyle]}>
      {shape === 'line' ? (
        <View style={[styles.sparkLine, { width: size }]} />
      ) : (
        <>
          <View style={styles.sparkHalo}>
            <Icon name={shape} variant="filled" size={size + 4} color={color ?? '#BCCBDF'} />
          </View>
          <Icon name={shape} variant="filled" size={size} color={color ?? '#F4F7FC'} />
        </>
      )}
    </Animated.View>
  );
}

export function PebbleShine({
  iconSize,
  progress,
  start,
  end,
  smooth = false,
}: {
  iconSize: number;
  progress: SharedValue<number>;
  start: number;
  end: number;
  smooth?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const mask = `pebble-mask-${id}`;
  const gradient = `pebble-shine-${id}`;
  const stripe = useAnimatedProps(() => {
    const sweep = interpolate(progress.get(), [start, end], [0, 1], 'clamp');
    const settling = smooth ? sweep * sweep * (3 - 2 * sweep) : 1 - (1 - sweep) ** 2;
    return {
      x: interpolate(settling, [0, 1], [-64, 102]),
      y: interpolate(settling, [0, 1], [-6, -32]),
    };
  });

  return (
    <Svg width={iconSize} height={iconSize} viewBox="0 0 100 100">
      <Defs>
        <Mask id={mask} x="0" y="0" width="100" height="100" maskUnits="userSpaceOnUse" maskType="alpha">
          <SvgImage href={defaultSplash.image} width="100" height="100" />
        </Mask>
        <LinearGradient id={gradient} x1="0%" y1="60%" x2="100%" y2="40%">
          <Stop offset="0" stopColor="#D9E8FF" stopOpacity="0" />
          <Stop offset="0.32" stopColor="#D9E8FF" stopOpacity="0.42" />
          <Stop offset="0.52" stopColor="#FFFFFF" />
          <Stop offset="0.72" stopColor="#EEDEFF" stopOpacity="0.48" />
          <Stop offset="1" stopColor="#EEDEFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <AnimatedRect
        x={-64}
        y={-6}
        animatedProps={stripe}
        width="62"
        height="136"
        fill={`url(#${gradient})`}
        mask={`url(#${mask})`}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  spark: { position: 'absolute', top: '50%', left: '50%', alignItems: 'center', justifyContent: 'center' },
  sparkHalo: { position: 'absolute', opacity: 0.24 },
  sparkLine: { height: 1.5, borderRadius: 1, backgroundColor: '#E0E9F5' },
});
