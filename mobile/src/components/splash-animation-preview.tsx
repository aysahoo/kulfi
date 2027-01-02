import { StatusBar } from 'expo-status-bar';
import { useEffect, useId, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { duration as logoDuration } from '@/components/comimi/motion';
import { MiliyoSplash } from '@/components/launch-splash';
import { GamePoster } from '@/components/game-poster';
import { PebbleAssemblyArtwork, pebbleAssemblyDuration } from '@/components/pebble-assembly';
import { PebbleShine, SplashSpark, type Spark } from '@/components/pebble-splash-effects';
import { defaultSplash, pebbleImage, SplashArtwork } from '@/components/splash-artwork';
import { tabStyles } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { games } from '@/constants/games';
import { Spacing } from '@/constants/theme';
import { themed, useTheme } from '@/hooks/use-theme';

const animations = ['Color Wash', 'Soft Bloom'] as const;
const miliyo = 'Miliyo';
const logoShine = 'Logo Shine';
const pebbleAssembly = 'Pebble Assembly';
type ColorAnimation = typeof animations[number];
type SplashAnimation = ColorAnimation | typeof miliyo | typeof logoShine | typeof pebbleAssembly;

const coral = '#FF957A';
const lilac = '#AD7AFF';
const sky = '#3DC9FF';
const dissolveStart = 0.8;
const logoLanded = 0.39;
const colorPreviewTiming = { duration: 1800, delay: 220 };
const logoPreviewTiming = { duration: 880, delay: 60 };
const assemblyPreviewTiming = { duration: pebbleAssemblyDuration, delay: 0 };
const logoSparks: readonly Spark[] = [
  { x: -0.8, y: -0.3, size: 12, start: 0.52, shape: 'star' },
  { x: -0.68, y: 0.46, size: 10, start: 0.55, shape: 'line' },
  { x: -0.25, y: -0.74, size: 8, start: 0.56, shape: 'line' },
  { x: 0.48, y: -0.71, size: 14, start: 0.61, shape: 'star' },
  { x: 0.85, y: -0.16, size: 11, start: 0.63, shape: 'line' },
  { x: 0.65, y: 0.57, size: 9, start: 0.66, shape: 'star' },
];

export function SplashAnimationComparison({ iconScale }: { iconScale: number }) {
  const colors = useTheme();
  const styles = useStyles();
  const [replay, setReplay] = useState(0);
  const [washReady, setWashReady] = useState(false);
  const [bloomReady, setBloomReady] = useState(false);
  const [fullScreen, setFullScreen] = useState<SplashAnimation | null>(null);
  const [fullScreenReplay, setFullScreenReplay] = useState(0);
  const [fullScreenReady, setFullScreenReady] = useState(false);
  const blackPreview = fullScreen === miliyo || fullScreen === logoShine || fullScreen === pebbleAssembly;
  const modalTiming = fullScreen === miliyo ? { duration: logoDuration * 1000, delay: 0, linear: true }
    : fullScreen === pebbleAssembly ? assemblyPreviewTiming
    : fullScreen === logoShine ? logoPreviewTiming : colorPreviewTiming;
  const reduceMotion = useReducedMotion();
  const comparisonProgress = useSplashProgress(replay, washReady && bloomReady, reduceMotion);
  const fullScreenProgress = useSplashProgress(fullScreenReplay, fullScreenReady, reduceMotion, modalTiming);

  function closePreview() {
    setFullScreen(null);
    setFullScreenReplay(0);
    setFullScreenReady(false);
  }

  return (
    <View style={styles.section}>
      {([miliyo, pebbleAssembly, logoShine] as const).map((animation) => (
        <Pressable
          key={animation}
          accessibilityRole="button"
          accessibilityLabel={`Play ${animation} full-screen`}
          onPress={() => setFullScreen(animation)}
          style={[styles.button, styles.blackButton]}>
          <ThemedText type="smallBold" style={{ color: colors.onButton }}>{animation} · Full-screen</ThemedText>
        </Pressable>
      ))}
      <View style={styles.row}>
        {animations.map((animation) => (
          <View key={animation} style={styles.column}>
            <ThemedText type="smallBold">{animation}</ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Play ${animation} full-screen`}
              onPress={() => setFullScreen(animation)}
              style={styles.phone}>
              <SplashAnimationPreview
                animation={animation}
                iconSize={defaultSplash.iconSize * iconScale}
                progress={comparisonProgress}
                reduceMotion={reduceMotion}
                onReady={animation === 'Color Wash' ? setWashReady : setBloomReady}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open ${animation} full-screen`}
              onPress={() => setFullScreen(animation)}
              style={styles.button}>
              <ThemedText type="smallBold">Full-screen</ThemedText>
            </Pressable>
          </View>
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={() => setReplay((count) => count + 1)} style={styles.button}>
        <ThemedText type="smallBold">Replay both</ThemedText>
      </Pressable>
      {fullScreen && (
        <Modal
          visible
          animationType="none"
          presentationStyle="fullScreen"
          statusBarTranslucent
          navigationBarTranslucent
          onShow={() => setFullScreenReplay((count) => count + 1)}
          onRequestClose={closePreview}>
          <View style={[styles.screen, blackPreview && styles.black]} onAccessibilityEscape={closePreview}>
            {blackPreview && <StatusBar style="light" />}
            <SplashAnimationPreview
              animation={fullScreen}
              iconSize={defaultSplash.iconSize}
              progress={fullScreenProgress}
              reduceMotion={reduceMotion}
              onReady={setFullScreenReady}
              fullScreen
            />
            <SafeAreaView pointerEvents="box-none" style={styles.overlay}>
              <View pointerEvents="box-none" style={styles.modalActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setFullScreenReplay((count) => count + 1)}
                  style={[styles.button, blackPreview ? styles.blackButton : styles.modalButton]}>
                  <ThemedText type="smallBold" themeColor={blackPreview ? 'onButton' : 'text'}>Replay</ThemedText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={closePreview}
                  style={[styles.button, blackPreview ? styles.blackButton : styles.modalButton]}>
                  <ThemedText type="smallBold" themeColor={blackPreview ? 'onButton' : 'text'}>Done</ThemedText>
                </Pressable>
              </View>
            </SafeAreaView>
          </View>
        </Modal>
      )}
    </View>
  );
}

function useSplashProgress(
  replay: number,
  ready: boolean,
  reduceMotion: boolean,
  { duration, delay, linear }: { duration: number; delay: number; linear?: boolean } = colorPreviewTiming,
) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(0);
    if (!ready || !replay) return;

    progress.set(withDelay(delay, withTiming(1, {
      duration: reduceMotion ? 420 : duration,
      easing: linear ? Easing.linear : Easing.inOut(Easing.sin),
      reduceMotion: ReduceMotion.Never,
    }), ReduceMotion.Never));

    return () => cancelAnimation(progress);
  }, [delay, duration, linear, progress, ready, reduceMotion, replay]);

  return progress;
}

function SplashAnimationPreview({
  animation,
  iconSize,
  progress,
  reduceMotion,
  onReady,
  fullScreen = false,
}: {
  animation: SplashAnimation;
  iconSize: number;
  progress: SharedValue<number>;
  reduceMotion: boolean;
  onReady: (ready: boolean) => void;
  fullScreen?: boolean;
}) {
  const styles = useStyles();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const [imageReady, setImageReady] = useState(false);
  const hasEntrance = animation === logoShine && !reduceMotion;
  const logoOnly = animation === logoShine || animation === pebbleAssembly;
  const wash = animation === 'Color Wash';
  const ready = animation === miliyo || (imageReady && width > 0 && height > 0);
  const logoTime = useDerivedValue(() => reduceMotion ? logoDuration : progress.get() * logoDuration);

  useEffect(() => {
    if (ready) onReady(true);
  }, [onReady, ready]);

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.36, 0.52], [1, 0], 'clamp'),
  }));
  const dissolveStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [reduceMotion ? 0.56 : dissolveStart, 1], [1, 0], 'clamp'),
  }));
  const colorStyle = useAnimatedStyle(() => {
    const position = progress.get();
    const opacity = interpolate(position, [0.04, wash ? 0.34 : 0.42], [0, 1], 'clamp');
    if (reduceMotion) return { opacity };

    const travel = interpolate(position, [0, dissolveStart], [0, 1], 'clamp');
    const settling = travel * travel * (3 - 2 * travel);
    if (wash) {
      return {
        opacity,
        transform: [
          { translateX: interpolate(settling, [0, 1], [-width * 0.52, width * 0.43]) },
          { translateY: interpolate(settling, [0, 1], [height * 0.17, -height * 0.14]) },
        ],
      };
    }

    return { opacity, transform: [{ scale: interpolate(settling, [0, 1], [0.74, 1.16]) }] };
  });
  const entranceStyle = useAnimatedStyle(() => {
    const entrance = interpolate(progress.get(), [0, logoLanded], [0, 1], 'clamp');
    const lift = 1 - (1 - entrance) ** 3;
    return {
      opacity: height > 0 ? 1 : 0,
      transform: [
        { translateY: interpolate(lift, [0, 0.99, 1], [height / 2 + iconSize, -3, 0]) },
        { rotate: `${interpolate(entrance, [0, 0.77, 1], [-18, 2.5, 0])}deg` },
      ],
    };
  });
  if (animation === miliyo) return <MiliyoSplash time={logoTime} />;

  return (
    <View
      pointerEvents="none"
      style={[styles.screen, logoOnly && styles.black]}
      onLayout={({ nativeEvent }) => {
        const { width, height } = nativeEvent.layout;
        setSize({ width, height });
      }}>
      {!logoOnly && (
        <SafeAreaView edges={fullScreen ? ['top', 'left', 'right'] : []} style={styles.screen}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={[tabStyles.list, fullScreen && height < 720 && tabStyles.compact, !fullScreen && { width: 390, transformOrigin: 'top left', alignSelf: 'flex-start',
              transform: [{ scale: width / 390 }] }]}>
            <View style={tabStyles.actions}>
              <ThemedText style={tabStyles.title}>Games</ThemedText>
            </View>
            <View style={[tabStyles.results, tabStyles.grid]}>
              {games.map(game => (
                <View key={game.route} style={tabStyles.tile}>
                  <GamePoster title={game.name} kind={game.poster} />
                </View>
              ))}
            </View>
          </View>
        </SafeAreaView>
      )}
      <Animated.View style={[styles.overlay, !logoOnly && dissolveStyle]}>
        {!logoOnly && (
          <>
            <Animated.View style={[styles.overlay, styles.splash, backgroundStyle]} />
            <Animated.View style={[styles.gradient, wash && styles.wash, colorStyle]}>
              <SplashColor animation={animation} />
            </Animated.View>
          </>
        )}
        {animation === pebbleAssembly ? (
          <PebbleAssemblyArtwork
            iconSize={iconSize}
            progress={progress}
            reduceMotion={reduceMotion}
            onImageSettled={() => setImageReady(true)}
          />
        ) : (
          <>
            {hasEntrance && logoSparks.map((spark) => (
              <SplashSpark key={spark.start} spark={spark} iconSize={iconSize} progress={progress} duration={0.29} />
            ))}
            <Animated.View style={[styles.overlay, hasEntrance && entranceStyle]}>
              <SplashArtwork
                image={pebbleImage}
                backgroundColor="transparent"
                iconSize={iconSize}
                onImageSettled={() => setImageReady(true)}
              />
              {!reduceMotion && (
                <View pointerEvents="none" style={[styles.overlay, styles.shine]}>
                  <PebbleShine
                    iconSize={iconSize}
                    progress={progress}
                    start={hasEntrance ? logoLanded : 0.43}
                    end={hasEntrance ? 0.88 : dissolveStart}
                    smooth={hasEntrance}
                  />
                </View>
              )}
            </Animated.View>
          </>
        )}
      </Animated.View>
    </View>
  );
}

function SplashColor({ animation }: { animation: ColorAnimation }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (animation === 'Color Wash') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={`wash-${id}`} x1="0%" y1="75%" x2="100%" y2="25%">
            <Stop offset="0" stopColor={sky} />
            <Stop offset="0.44" stopColor={lilac} />
            <Stop offset="0.8" stopColor={coral} />
            <Stop offset="1" stopColor="#FFD6AE" />
          </LinearGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#wash-${id})`} />
      </Svg>
    );
  }

  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id={`coral-${id}`} cx="12%" cy="82%" r="80%">
          <Stop offset="0" stopColor="#FF9A9B" />
          <Stop offset="1" stopColor="#FF9A9B" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={`lilac-${id}`} cx="76%" cy="28%" r="76%">
          <Stop offset="0" stopColor="#C6A2FF" />
          <Stop offset="1" stopColor={lilac} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={`sky-${id}`} cx="85%" cy="88%" r="68%">
          <Stop offset="0" stopColor="#73D7FF" />
          <Stop offset="1" stopColor={sky} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="100" height="100" fill="#635485" />
      <Rect width="100" height="100" fill={`url(#coral-${id})`} />
      <Rect width="100" height="100" fill={`url(#lilac-${id})`} />
      <Rect width="100" height="100" fill={`url(#sky-${id})`} />
    </Svg>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  section: { gap: Spacing.three },
  row: { flexDirection: 'row', gap: Spacing.three },
  column: { flex: 1, gap: Spacing.two },
  phone: { aspectRatio: 390 / 844, borderRadius: 20, overflow: 'hidden' },
  screen: { flex: 1, backgroundColor: colors.background, overflow: 'hidden' },
  black: { backgroundColor: defaultSplash.backgroundColor },
  overlay: { ...StyleSheet.absoluteFill },
  shine: { alignItems: 'center', justifyContent: 'center' },
  splash: { backgroundColor: '#141516' },
  gradient: { position: 'absolute', top: '-20%', right: '-20%', bottom: '-20%', left: '-20%' },
  wash: { left: '-55%', right: '-55%' },
  button: {
    minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.three,
    borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: colors.border,
  },
  modalButton: { backgroundColor: colors.background },
  blackButton: { backgroundColor: '#000000', borderColor: '#333333' },
  modalActions: {
    flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end',
    gap: Spacing.two, paddingBottom: Spacing.four,
  },
}));
