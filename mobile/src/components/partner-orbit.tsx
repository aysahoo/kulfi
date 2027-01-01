import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing, interpolate, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue,
  withDelay, withTiming, type FrameInfo, type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icons';
import { iconTiming } from '@/components/icons/motion';
import { ProfileAvatar } from '@/components/profile-avatar';
import { themed, useTheme } from '@/hooks/use-theme';

const hearts = ['#FF619A', '#FFB7D1', '#F74788', '#FF91B9', '#FFD0E2', '#FF76AA', '#FFA5C6'];
const size = 112;
const artWidth = 310;
const artHeight = 220;
const overlap = 26;
const radiusX = 140;
const radiusY = 72;
const orbitDuration = 18000;

function OrbitHeart({ index, phase, flight }: {
  index: number;
  phase: SharedValue<number>;
  flight: SharedValue<number>;
}) {
  const styles = useStyles();
  const angle = useDerivedValue(() => {
    const turn = 2 * Math.PI * (phase.get() + (index + 0.3) / hearts.length) + 1.4 * flight.get();
    // Move through the narrow ends faster to keep the speed even along the ellipse.
    return turn + 0.14 * Math.sin(2 * turn);
  });
  // Switch visibility at the ends of the orbit without reordering native views.
  const rear = useAnimatedStyle(() => ({ opacity: Math.sin(angle.get()) <= 0 ? 1 : 0 }));
  const front = useAnimatedStyle(() => ({ opacity: Math.sin(angle.get()) > 0 ? 1 : 0 }));
  const motion = useAnimatedStyle(() => {
    const depth = Math.sin(angle.get());
    const horizontal = Math.cos(angle.get());
    return {
      opacity: 0.82 + depth * 0.18,
      transform: [
        { translateX: horizontal * radiusX },
        { translateY: depth * radiusY - 13 * horizontal },
        { rotate: `${horizontal * 18}deg` },
        { scale: 1 + depth * 0.18 },
      ],
    };
  });
  const heart = (
    <Animated.View style={motion}>
      <Icon name="heart" variant="filled" color={hearts[index]} size={15 + index % 4 * 2} />
    </Animated.View>
  );
  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.particle, rear]}>{heart}</Animated.View>
      <Animated.View pointerEvents="none" style={[styles.particle, styles.foreground, front]}>{heart}</Animated.View>
    </>
  );
}

function BurstHeart({ index, progress, tapSide }: {
  index: number;
  progress: SharedValue<number>;
  tapSide: SharedValue<number>;
}) {
  const styles = useStyles();
  const motion = useAnimatedStyle(() => {
    const t = progress.get();
    const side = tapSide.get();
    if (side !== 0) {
      // A small fan above the tapped avatar. Reserve the full burst for a connection.
      const spread = (index - 2) / 2;
      return {
        opacity: index < 5 ? interpolate(t, [0, 0.22, 0.55, 1], [0, 0.9, 0.8, 0]) : 0,
        transform: [
          { translateX: side * (size + 8 - overlap) / 2 + spread * (14 + 42 * t) },
          { translateY: -35 - (61 - 25 * Math.abs(spread)) * t },
          { rotate: `${spread * 24 * t}deg` },
          { scale: interpolate(t, [0, 0.4, 1], [0.25, 0.82, 0.48]) },
        ],
      };
    }
    const angle = Math.PI * 2 * index / hearts.length;
    return {
      opacity: interpolate(t, [0, 0.15, 0.6, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: Math.cos(angle) * radiusX * t },
        { translateY: (Math.sin(angle) * 86 - 12) * t },
        { rotate: `${Math.cos(angle) * 42 * t}deg` },
        { scale: interpolate(t, [0, 0.4, 1], [0.3, 1.15, 0.6]) },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.particle, styles.front, motion]}>
      <Icon name="heart" variant="filled" color={hearts[index]} size={20} />
    </Animated.View>
  );
}

function useAvatarMotion(phase: SharedValue<number>, bounce: SharedValue<number>, side: number,
  close: boolean, reduced: boolean, tapSide: SharedValue<number>) {
  const shift = useSharedValue(side * (close ? -5 : 3));
  useEffect(() => {
    shift.set(withTiming(side * (close ? -5 : 3), iconTiming(350)));
  }, [shift, close, side]);
  return useAnimatedStyle(() => {
    if (reduced) return {};
    const tapping = tapSide.get() === side;
    const wave = Math.sin(phase.get() * Math.PI * (side < 0 ? 8 : 10) + side);
    return {
      transform: [
        { translateX: shift.get() },
        { translateY: wave * 3 },
        { scale: interpolate(bounce.get(), [0, 0.3, 0.65, 1], tapping ? [1, 1.04, 0.995, 1] : [1, 1.08, 0.98, 1]) },
      ],
    };
  });
}

const sparkles = [
  { left: 62, top: 15, size: 16 },
  { left: 268, top: 151, size: 12 },
  { left: 22, top: 58, size: 14 },
  { left: 232, top: 189, size: 16 },
  { left: 254, top: 28, size: 13 },
  { left: 46, top: 176, size: 15 },
];

function Twinkle({ phase, index }: { phase: SharedValue<number>; index: number }) {
  const styles = useStyles();
  const { left, top, size } = sparkles[index];
  const style = useAnimatedStyle(() => {
    const t = (phase.get() * 3 + index / sparkles.length) % 1;
    const glow = interpolate(t, [0, 0.1, 0.23, 1], [0, 1, 0, 0]);
    return { opacity: glow, transform: [{ scale: glow }, { rotate: `${t * 160}deg` }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.particle, { left, top }, style]}>
      <Icon name="avatarSpark" variant="filled" size={size} color="#FFB800" />
    </Animated.View>
  );
}

export function PartnerOrbit({ photo, partnerPhoto, partnerName, complete, succeeded }: {
  photo?: string | null;
  partnerPhoto?: string | null;
  partnerName?: string;
  complete: boolean;
  succeeded: boolean;
}) {
  const colors = useTheme();
  const styles = useStyles();
  const reduced = useReducedMotion();
  const [scale, setScale] = useState(1);
  const progress = useSharedValue(1);
  const phase = useSharedValue(0);
  const flight = useSharedValue(0);
  const tapSide = useSharedValue(0);
  const leftBounce = useSharedValue(1);
  const rightBounce = useSharedValue(1);
  const wasSuccessful = useRef(succeeded);
  const together = complete || !!partnerName;

  // Preserve fractional frames across laps and avoid jumping after app suspension.
  const advanceOrbit = useCallback(({ timeSincePreviousFrame }: FrameInfo) => {
    'worklet';
    if (timeSincePreviousFrame === null) return;
    const elapsed = Math.min(timeSincePreviousFrame, 1000 / 30);
    phase.set((phase.get() + elapsed / orbitDuration) % 1);
  }, [phase]);
  useFrameCallback(advanceOrbit, !reduced);

  useEffect(() => {
    const justSucceeded = succeeded && !wasSuccessful.current;
    wasSuccessful.current = succeeded;
    if (!justSucceeded) return;
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    if (reduced) return;
    tapSide.set(0);
    flight.set(0);
    flight.set(withTiming(1, { duration: 660, easing: Easing.inOut(Easing.quad) }));
    for (const bounce of [leftBounce, rightBounce]) {
      bounce.set(0);
      bounce.set(withDelay(590, withTiming(1, iconTiming(590))));
    }
    progress.set(0);
    progress.set(withDelay(620, withTiming(1, iconTiming(1150))));
  }, [succeeded, reduced, flight, leftBounce, rightBounce, progress, tapSide]);

  function tap(side: -1 | 1) {
    if (reduced || progress.get() < 1) return;
    if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
    tapSide.set(side);
    const bounce = side === -1 ? leftBounce : rightBounce;
    bounce.set(0);
    bounce.set(withTiming(1, { duration: 380, easing: Easing.out(Easing.quad) }));
    progress.set(0);
    progress.set(withTiming(1, { duration: 760, easing: Easing.out(Easing.quad) }));
  }

  const leftStyle = useAvatarMotion(phase, leftBounce, -1, together, reduced, tapSide);
  const rightStyle = useAvatarMotion(phase, rightBounce, 1, together, reduced, tapSide);
  const traveling = useAnimatedStyle(() => {
    const t = flight.get();
    return {
      opacity: interpolate(t, [0, 0.16, 0.85, 1], [0, 1, 1, 0]),
      transform: [{ translateX: (t - 0.5) * (size + 8 - overlap - 10) }, { translateY: -54 * Math.sin(t * Math.PI) }],
    };
  });

  return (
    <View
      style={styles.stage}
      onLayout={({ nativeEvent: { layout } }) => {
        // Keep the full orbit and bursts inside the space left by the invite controls.
        setScale(Math.min(layout.width / artWidth, layout.height / artHeight));
      }}>
      <View collapsable={false} style={[styles.art, { transform: [{ scale }] }]}>
        {hearts.map((_, index) => (
          <OrbitHeart key={index} index={index} phase={phase} flight={flight} />
        ))}
        {!reduced && (
          <>
            {sparkles.map((_, index) => <Twinkle key={index} phase={phase} index={index} />)}
            <Animated.View pointerEvents="none" style={[styles.particle, styles.front, traveling]}>
              <Icon name="heart" variant="filled" size={28} color="#EC377C" />
            </Animated.View>
          </>
        )}
        <View style={styles.pair}>
          <Animated.View style={[styles.avatar, leftStyle]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Play heart animation"
              disabled={reduced} accessible={!reduced} onPress={() => tap(-1)}>
              <ProfileAvatar uri={photo} size={size} />
            </Pressable>
          </Animated.View>
          <Animated.View style={[styles.avatar, styles.partner, rightStyle]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Play heart animation"
              disabled={reduced} accessible={!reduced} onPress={() => tap(1)}>
              {partnerName || partnerPhoto ? (
                <ProfileAvatar uri={partnerPhoto} partner size={size} />
              ) : (
                <View style={styles.placeholder}>
                  <Icon name={complete ? 'email' : 'add'} color={colors.iconMuted} size={38} />
                </View>
              )}
            </Pressable>
          </Animated.View>
        </View>
        {!reduced && hearts.map((_, index) => (
          <BurstHeart key={index} index={index} progress={progress} tapSide={tapSide} />
        ))}
      </View>
    </View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center', flexGrow: 1, minHeight: 168, maxHeight: 252 },
  art: { position: 'absolute', width: artWidth, height: artHeight, alignItems: 'center', justifyContent: 'center' },
  pair: { zIndex: 1, flexDirection: 'row', alignItems: 'center' },
  avatar: { padding: 4, borderRadius: size / 2 + 4, backgroundColor: colors.background },
  partner: { marginLeft: -overlap },
  placeholder: {
    width: size, height: size, alignItems: 'center', justifyContent: 'center',
    borderRadius: size / 2, borderStyle: 'dashed', borderWidth: 2, borderColor: colors.border,
  },
  particle: { position: 'absolute' },
  foreground: { zIndex: 2 },
  front: { zIndex: 3 },
}));
