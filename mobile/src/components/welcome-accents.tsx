import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icons';

type Accent = {
  name: Extract<IconName, 'photo' | 'avatarSpark' | 'heart' | 'camera' | 'location' | 'email'>;
  color: string;
  size: number;
  x: number;
  y: number;
  angle: number;
};

const accents = {
  above: [
    { name: 'photo', color: '#80C6FF', size: 54, x: 12, y: 43, angle: -16 },
    { name: 'avatarSpark', color: '#FFBE38', size: 22, x: 31, y: 27, angle: 10 },
    { name: 'heart', color: '#FF93B4', size: 38, x: 57, y: 25, angle: 12 },
    { name: 'camera', color: '#B5A1FA', size: 49, x: 88, y: 60, angle: 16 },
    { name: 'avatarSpark', color: '#FFBE38', size: 26, x: 33, y: 75, angle: -8 },
  ],
  below: [
    { name: 'heart', color: '#FF93B4', size: 34, x: 14, y: 43, angle: -15 },
    { name: 'avatarSpark', color: '#FFBE38', size: 19, x: 31, y: 30, angle: 8 },
    { name: 'location', color: '#7CD6B6', size: 38, x: 51, y: 65, angle: 12 },
    { name: 'email', color: '#80C6FF', size: 48, x: 84, y: 37, angle: -14 },
  ],
} satisfies Record<'above' | 'below', Accent[]>;

function feedback() {
  if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
}

function play(progress: SharedValue<number>, duration: number) {
  progress.set(0);
  progress.set(withTiming(1, { duration, easing: Easing.linear }));
}

export function useWelcomeMotion() {
  const reduced = useReducedMotion();
  const hold = useSharedValue(0);
  const wave = useSharedValue(1);
  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - hold.get() * 0.09 }],
  }));

  return {
    hold, wave, logoStyle,
    onPressIn: () => {
      if (!reduced) hold.set(withTiming(1, { duration: 210 }));
    },
    onPressOut: () => hold.set(withSpring(0, { stiffness: 260, damping: 14 })),
    onPress: () => {
      feedback();
      if (!reduced) play(wave, 720);
    },
  };
}

type AccentMotion = {
  position: keyof typeof accents;
  hold: SharedValue<number>;
  wave: SharedValue<number>;
};

const labels = {
  photo: 'Tilt the photo', heart: 'Make the heart beat', camera: 'Flash the camera',
  avatarSpark: 'Spin the sparkle', location: 'Bounce the pin', email: 'Lift the letter',
};

function AccentButton({ accent, position, hold, wave }: AccentMotion & { accent: Accent }) {
  const { name, color, size, x, y, angle } = accent;
  const reduced = useReducedMotion();
  const tap = useSharedValue(1);
  const target = Math.max(44, size);
  const direction = position === 'above' ? -1 : 1;
  const delay = Math.abs(x - 50) / 150 + (position === 'below' ? 0.1 : 0);
  const motion = useAnimatedStyle(() => {
    const t = tap.get();
    const ripple = interpolate(wave.get() - delay, [0, 0.16, 0.36, 0.58], [0, 1, -0.16, 0], 'clamp');
    const pop = interpolate(t, [0, 0.22, 0.52, 0.74, 1], [0, 1, -0.14, 0.08, 0]);
    const beat = name === 'heart' ? interpolate(t, [0, 0.2, 0.42, 0.62, 1], [0, 1, 0, 0.75, 0]) : pop;
    const lift = name === 'location' || name === 'email' ? 16 : 3;
    const tilt = name === 'avatarSpark' ? 90 * t : name === 'photo' ? 28 * pop : -angle * pop;
    return {
      transform: [
        { translateX: (50 - x) * 0.36 * hold.get() + (name === 'email' ? 9 * pop : 0) },
        { translateY: direction * (10 * ripple - 14 * hold.get()) - lift * pop },
        { rotate: `${angle + tilt + angle * ripple * 0.6}deg` },
        { scale: 1 + 0.2 * ripple + 0.34 * beat - 0.08 * hold.get() },
      ],
    };
  });
  const flash = useAnimatedStyle(() => ({
    opacity: interpolate(tap.get(), [0, 0.14, 0.55, 1], [0, 1, 0, 0]),
    transform: [{ scale: 0.5 + tap.get() * 1.6 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={labels[name]}
      onPress={() => {
        feedback();
        if (!reduced) play(tap, name === 'heart' ? 580 : 460);
      }}
      style={({ pressed }) => [styles.target, {
        width: target, height: target, left: `${x}%`, top: `${y}%`,
        marginLeft: -target / 2, marginTop: -target / 2, opacity: pressed ? 0.65 : 1,
      }]}>
      <Animated.View pointerEvents="none" style={motion}>
        <Icon name={name} size={size} color={color} variant="filled" />
        {name === 'camera' && (
          <Animated.View style={[styles.flash, flash]}>
            <Icon name="avatarSpark" size={22} color="#FFBE38" variant="filled" />
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
}

export function WelcomeAccents({ position, hold, wave }: AccentMotion) {
  return (
    <View style={styles.band} pointerEvents="box-none">
      {accents[position].map(accent => (
        <AccentButton key={accent.x} accent={accent} position={position} hold={hold} wave={wave} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { flex: 1, minHeight: 96, width: '100%' },
  target: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  flash: { position: 'absolute', top: -10, right: -8 },
});
