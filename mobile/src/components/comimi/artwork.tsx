import { StyleSheet, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

import { Cloud } from './cloud';
import { duration, ease, firstLanding, lastLanding, pulse, stagger } from './motion';
import { letters } from './paths';

type Clock = { time: SharedValue<number> };

function Letter({ time, index }: Clock & { index: number }) {
  const { comimiInk } = useTheme();
  const { x, d } = letters[index];
  const motion = useAnimatedStyle(() => {
    const t = time.get() - firstLanding - index * stagger;
    // Soften the entrance at the stage edge. Narrow stems follow the
    // round letters with a smaller turn so the word stays legible.
    const roll = ease(t, -1.04, 0);
    const travel = 1 - roll;
    const turn = index === 0 || index === letters.length - 1 ? 360 : 64;
    const settle = ease(t, 0, 0.23);
    const arc = 4 * roll * travel;
    const squash = pulse(t, -0.09, 0.015, 0.19);
    const entry = ease(roll, 0.04, 0.57);
    return { opacity: entry, transform: [
      { translateX: (108 - index * 18) * travel - 3 * (1 - settle) },
      { translateY: -17 * arc + 1.4 * squash },
      { rotate: `${turn * travel - 4 * (1 - settle)}deg` },
      { scaleX: 1 - 0.32 * travel - 0.3 * (1 - entry) + 0.04 * squash },
      { scaleY: 1 - 0.32 * travel - 0.3 * (1 - entry) - 0.07 * squash },
    ] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: x - 32, top: -18 }, motion]}>
      <Svg width={64} height={76} viewBox="-32 -38 64 76">
        <Path d={d} stroke={comimiInk} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

function Heart({ time, x, delay }: Clock & { x: number; delay: number }) {
  const { comimiHeart, comimiInk } = useTheme();
  const pop = useAnimatedStyle(() => {
    const t = time.get() - delay;
    const lift = ease(t, 0, 0.2);
    const peak = pulse(t, 0, 0.2, 0.39);
    return { transform: [
      { translateY: 12 * (1 - lift) - 4 * peak },
      { scale: lift + 0.16 * peak },
    ] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', top: -20, left: x - 7, width: 14, height: 14 }, pop]}>
      {[-1, 1].map(side => (
        <Animated.View key={side} style={[styles.lobe, {
          backgroundColor: side < 0 ? comimiHeart : comimiInk,
          transform: [{ translateX: side * 4.48 }, { rotate: `${-45 * side}deg` }],
        }]} />
      ))}
    </Animated.View>
  );
}

function SymbolMark({ time, standalone = false }: Clock & { standalone?: boolean }) {
  const motion = useAnimatedStyle(() => {
    const t = time.get();
    const peek = ease(t, 0, 0.42);
    const windup = pulse(t, 0.33, 0.57, 0.84);
    const release = ease(t, 0.57, 1.24);
    const float = pulse(t, 0.57, 0.94, firstLanding);
    const nudge = pulse(t, firstLanding - 0.1, firstLanding + 0.055, firstLanding + 0.35);
    const nod = pulse(t, lastLanding + 0.25, lastLanding + 0.41, duration);
    const squash = 0.09 * windup - 0.055 * float + 0.065 * nudge + 0.045 * nod;
    return { transform: [
      { translateX: (standalone ? 0 : 34) * (1 - release) + 6 * windup - 5 * nudge },
      { translateY: 96 * (1 - peek) - 6 * pulse(t, 0, 0.42, 0.57) - 12 * float },
      { rotate: `${8 * windup - 7 * float - 5 * nudge + 4 * nod}deg` },
      { scaleX: 1 + squash },
      { scaleY: 1 - squash },
    ] };
  });
  return (
    <Animated.View style={[styles.symbol, standalone && { left: 14 }, motion]}>
      <Cloud time={time} />
    </Animated.View>
  );
}

export function CloudMark({ time }: Clock) {
  return (
    <View style={{ width: 100, height: 99, transform: [{ scale: 0.48 }] }}>
      <View style={[styles.stage, { left: -14, right: -18 }]}>
        <SymbolMark time={time} standalone />
      </View>
    </View>
  );
}

export function MiliyoArtwork({ time, width }: Clock & { width: number }) {
  return (
    <View style={{ width: 360, height: 99, transform: [{ scale: width / 360 }] }}>
      <View style={styles.stage}>
        <SymbolMark time={time} />
        <View style={styles.word}>
          {letters.map(({ x }, index) => <Letter key={x} index={index} time={time} />)}
          {letters.map(({ x, heartOffset }) => heartOffset !== undefined && (
            <Heart key={x} time={time} x={x} delay={lastLanding + heartOffset} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'absolute', top: -22, bottom: 0, left: -6, right: 0, overflow: 'hidden' },
  symbol: { position: 'absolute', top: 21, left: 6, width: 100, height: 100, transformOrigin: 'center bottom' },
  word: { position: 'absolute', right: 14, bottom: 20, width: 225, height: 39 },
  lobe: { position: 'absolute', bottom: 0, width: 14, height: 21, borderRadius: 7, transformOrigin: 'center bottom' },
});
