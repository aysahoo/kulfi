import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

import { firstLanding, lastLanding, pulse } from './motion';

const silhouette = 'M12 51C8 37 18 25 32 25C40 8 64 5 74 23C90 21 100 37 94 51C104 69 88 87 71 84C61 96 40 97 30 88C9 92 -6 65 12 51Z';

function Eye({ x, y, time }: { x: number; y: number; time: SharedValue<number> }) {
  const id = useId().replace(/:/g, '');
  const blink = useAnimatedStyle(() => {
    const t = time.get();
    const close = pulse(t, lastLanding + 0.31, lastLanding + 0.405, lastLanding + 0.55);
    return { transform: [{ scaleY: 1 - 0.91 * close }] };
  });
  const glance = useAnimatedStyle(() => {
    const t = time.get();
    const look = pulse(t, 0.3, 0.61, firstLanding + 0.24);
    const follow = pulse(t, firstLanding, lastLanding + 0.14, lastLanding + 0.42);
    return { transform: [
      { translateX: (x < 50 ? 2 : -2) + 2.8 * look + 1.6 * follow },
      { translateY: -1.4 * look - 2.1 * follow },
    ] };
  });

  return (
    <Animated.View style={[styles.eye, { left: x - 13.5, top: y - 13.5 }, blink]}>
      <Animated.View style={glance}>
        <Svg width={27} height={27}>
          <Defs>
            <LinearGradient id={id} x1="0%" y1="0%" x2="70%" y2="100%">
              <Stop offset="0" stopColor="#14234F" />
              <Stop offset="1" stopColor="#304DA4" />
            </LinearGradient>
          </Defs>
          <Circle cx={13.5} cy={13.5} r={11} fill={`url(#${id})`} />
          <Path fill="white" d="M16 6L17.8 7.6L20 7.8L18.5 9.6L18.3 12L16.5 10.4L14 10L15.7 8.5Z" />
          <Circle cx={21} cy={10.5} r={0.95} fill="white" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export function Cloud({ time }: { time: SharedValue<number> }) {
  const { cloudEdge } = useTheme();
  const id = useId().replace(/:/g, '');
  return (
    <View>
      <Svg width={100} height={100}>
        <Defs>
          <LinearGradient id={id} x1="50%" y1="0%" x2="50%" y2="100%">
            <Stop offset="0" stopColor="#F4F5FF" />
            <Stop offset="1" stopColor="#D8E0FF" />
          </LinearGradient>
        </Defs>
        <Path d={silhouette} fill={`url(#${id})`} stroke={cloudEdge} strokeWidth={3.5} />
        <Path d="M20 47Q23 41 28 40 M62 35Q68 32 73 35" stroke="#354E9B" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </Svg>
      <Eye x={36} y={62} time={time} />
      <Eye x={68} y={54} time={time} />
    </View>
  );
}

const styles = StyleSheet.create({
  eye: { position: 'absolute', width: 27, height: 27, backgroundColor: 'white', borderRadius: 14, overflow: 'hidden' },
});
