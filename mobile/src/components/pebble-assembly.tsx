import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, type SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, G, Image as SvgImage, LinearGradient, Mask, RadialGradient, Rect, Stop } from 'react-native-svg';

import { PebbleShine, SplashSpark, type Spark } from '@/components/pebble-splash-effects';
import { defaultSplash, SplashArtwork } from '@/components/splash-artwork';

export const pebbleAssemblyDuration = 1850;
const pebbleAssemblyDocked = 0.47;
const pebbleAssemblySettled = 0.76;
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const pieces = [
  { color: '#FF9D8B', x: -1, y: -1 },
  { color: '#BFA7FF', x: 1, y: -1 },
  { color: '#75CEFF', x: -1, y: 1 },
  { color: '#8EE6C7', x: 1, y: 1 },
] as const;

type Piece = (typeof pieces)[number];
type AssemblyProps = { iconSize: number; progress: SharedValue<number> };

const blush = '#F5A8BE';
const pearl = '#FFF4F8';

const assemblySparks: readonly Spark[] = [
  { x: -0.82, y: -0.76, size: 20, start: pebbleAssemblySettled + 0.004, shape: 'heart', color: blush },
  { x: 0.79, y: -0.65, size: 19, start: pebbleAssemblySettled + 0.011, shape: 'heart', color: pearl },
  { x: -1.3, y: -0.69, size: 13, start: pebbleAssemblySettled + 0.017, shape: 'heart', color: pearl },
  { x: 1.25, y: -0.72, size: 15, start: pebbleAssemblySettled + 0.022, shape: 'heart', color: blush },
  { x: -0.46, y: -1.27, size: 16, start: pebbleAssemblySettled + 0.029, shape: 'heart', color: blush },
  { x: 0.46, y: -1.26, size: 14, start: pebbleAssemblySettled + 0.034, shape: 'heart', color: pearl },

  { x: -1.55, y: -1.04, size: 13, start: pebbleAssemblySettled + 0.049, shape: 'heart', color: blush },
  { x: 1.5, y: -1, size: 14, start: pebbleAssemblySettled + 0.056, shape: 'heart', color: pearl },
  { x: -0.79, y: -1.53, size: 17, start: pebbleAssemblySettled + 0.063, shape: 'heart', color: pearl },
  { x: 0.77, y: -1.59, size: 18, start: pebbleAssemblySettled + 0.07, shape: 'heart', color: blush },
  { x: -0.24, y: -1.68, size: 11, start: pebbleAssemblySettled + 0.079, shape: 'heart', color: blush },
  { x: 0.22, y: -1.63, size: 12, start: pebbleAssemblySettled + 0.085, shape: 'heart', color: pearl },

  { x: -0.8, y: 0.13, size: 9, start: pebbleAssemblySettled + 0.036, shape: 'line' },
  { x: 0.84, y: 0.16, size: 8, start: pebbleAssemblySettled + 0.074, shape: 'line' },
];

export function PebbleAssemblyArtwork({
  iconSize,
  progress,
  reduceMotion,
  onImageSettled,
}: AssemblyProps & { reduceMotion: boolean; onImageSettled: () => void }) {
  const markStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [pebbleAssemblyDocked, 0.57], [0, 1], 'clamp'),
  }));
  const turnStyle = useAnimatedStyle(() => {
    const turn = interpolate(progress.get(), [0, 0.72], [0, 1], 'clamp');
    return { transform: [{ rotate: `${-112 * (1 - turn) ** 1.4}deg` }] };
  });

  return (
    <>
      {!reduceMotion && assemblySparks.map((spark) => (
        <SplashSpark key={spark.start} spark={spark} iconSize={iconSize} progress={progress} duration={0.15} />
      ))}
      <Animated.View style={[StyleSheet.absoluteFill, !reduceMotion && turnStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, !reduceMotion && markStyle]}>
          <SplashArtwork
            image={defaultSplash.image}
            backgroundColor="transparent"
            iconSize={iconSize}
            onImageSettled={onImageSettled}
          />
        </Animated.View>
        {!reduceMotion && (
          <>
            <PebbleAssembly iconSize={iconSize} progress={progress} />
            <View pointerEvents="none" style={styles.center}>
              <PebbleShine iconSize={iconSize} progress={progress} start={pebbleAssemblySettled} end={0.985} smooth />
            </View>
          </>
        )}
      </Animated.View>
    </>
  );
}

function smoothPhase(position: number, start: number, end: number) {
  'worklet';
  const phase = interpolate(position, [start, end], [0, 1], 'clamp');
  return phase * phase * (3 - 2 * phase);
}

function PebbleAssembly({ iconSize, progress }: AssemblyProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const mask = `assembly-mask-${id}`;
  const reflection = `assembly-reflection-${id}`;
  const mergedStyle = useAnimatedStyle(() => {
    const position = progress.get();
    return {
      opacity: smoothPhase(position, 0.3, pebbleAssemblyDocked)
        * (1 - smoothPhase(position, 0.57, pebbleAssemblySettled)),
    };
  });
  const reflectionMotion = useAnimatedProps(() => ({
    x: interpolate(progress.get(), [0.52, 0.73], [-58, 102], 'clamp'),
  }));

  return (
    <View pointerEvents="none" style={styles.center}>
      <View style={{ width: iconSize, height: iconSize }}>
        <Animated.View style={[StyleSheet.absoluteFill, mergedStyle]}>
          <Svg width={iconSize} height={iconSize} viewBox="0 0 100 100">
            <Defs>
              <Mask id={mask} x="0" y="0" width="100" height="100" maskUnits="userSpaceOnUse" maskType="alpha">
                <SvgImage href={defaultSplash.image} width="100" height="100" />
              </Mask>
              {pieces.map(({ color, x, y }, index) => (
                <RadialGradient
                  key={color}
                  id={`assembly-color-${id}-${index}`}
                  cx={x < 0 ? '34%' : '66%'}
                  cy={y < 0 ? '34%' : '66%'}
                  r="43%">
                  <Stop offset="0" stopColor={color} />
                  <Stop offset="0.52" stopColor={color} />
                  <Stop offset="1" stopColor={color} stopOpacity="0" />
                </RadialGradient>
              ))}
              <LinearGradient id={reflection} x1="0%" y1="64%" x2="100%" y2="36%">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
                <Stop offset="0.42" stopColor="#FFF5FF" stopOpacity="0.3" />
                <Stop offset="0.53" stopColor="#FFFFFF" stopOpacity="0.56" />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <G mask={`url(#${mask})`}>
              <Rect width="100" height="100" fill="#E6DBF1" />
              {pieces.map((piece, index) => (
                <MovingColor key={piece.color} piece={piece} progress={progress} fill={`url(#assembly-color-${id}-${index})`} />
              ))}
              <AnimatedRect x={-58} y={-16} width={56} height={132} animatedProps={reflectionMotion} fill={`url(#${reflection})`} />
            </G>
          </Svg>
        </Animated.View>
        {pieces.map((piece) => (
          <AssemblyPiece key={piece.color} piece={piece} iconSize={iconSize} progress={progress} />
        ))}
      </View>
    </View>
  );
}

function MovingColor({ piece, progress, fill }: { piece: Piece; progress: SharedValue<number>; fill: string }) {
  const { x, y } = piece;
  const motion = useAnimatedProps(() => {
    const turn = smoothPhase(progress.get(), pebbleAssemblyDocked, pebbleAssemblySettled) * Math.PI * 0.22;
    const cosine = Math.cos(turn);
    const sine = Math.sin(turn);
    return {
      x: -25 + ((cosine - 1) * x - sine * y) * 11,
      y: -25 + ((cosine - 1) * y + sine * x) * 11,
    };
  });

  return <AnimatedRect x={-25} y={-25} width={150} height={150} fill={fill} animatedProps={motion} />;
}

function AssemblyPiece({ piece, iconSize, progress }: AssemblyProps & { piece: Piece }) {
  const { color, x, y } = piece;
  const size = iconSize * 0.37;
  const motion = useAnimatedStyle(() => {
    const position = progress.get();
    const travel = smoothPhase(position, 0, pebbleAssemblyDocked);
    const distance = interpolate(travel, [0, 1], [1.16, 0.215]);
    const stretch = Math.sin(travel * Math.PI);
    const sizeProgress = interpolate(travel, [0, 1], [0.55, 1]);
    const tilt = x * y * 45 * (1 - smoothPhase(travel, 0.58, 1));

    return {
      opacity: smoothPhase(position, 0, 0.075) * (1 - smoothPhase(position, 0.34, 0.5)),
      transform: [
        { translateX: x * distance * iconSize },
        { translateY: y * distance * iconSize },
        { rotate: `${tilt}deg` },
        { scaleX: sizeProgress + 0.42 * stretch },
        { scaleY: sizeProgress - 0.14 * stretch },
      ],
    };
  });
  const highlightStyle = useAnimatedStyle(() => {
    const phase = progress.get();
    return {
      opacity: interpolate(phase, [0.06, 0.23, 0.44], [0.13, 0.53, 0.05], 'clamp'),
      transform: [{ translateX: interpolate(phase, [0.08, 0.39], [-size * 0.18, size * 0.23], 'clamp') }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        { width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: size * 0.4, backgroundColor: color },
        motion,
      ]}>
      <Animated.View style={[styles.highlight, highlightStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  piece: { position: 'absolute', left: '50%', top: '50%', overflow: 'hidden' },
  highlight: {
    position: 'absolute', left: '20%', width: '53%', top: '12%', height: '21%',
    borderRadius: 12, backgroundColor: '#FFFFFF',
  },
});
