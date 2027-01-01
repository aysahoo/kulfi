import { type Href, router, useFocusEffect, useScrollToTop } from 'expo-router';
import { useBottomTabBarHeight } from 'expo-router/js-tabs';
import { type ComponentRef, useCallback, useRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, type SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue,
  withRepeat, withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, iconTokens } from '@/components/icons';
import { ProfileButton } from '@/components/profile-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useLibrary } from '@/hooks/use-library';
import { games } from '@/lib/games';

const icons = {
  custom: 'edit',
  guesses: 'gift',
  stories: 'heart',
  together: 'clock',
  choices: 'star',
  saved: 'bookmark',
} as const;

const collectionIconColors = {
  choices: '#FFB800',
  guesses: '#F77E9F',
  stories: '#FF4614',
  together: '#0093EB',
} as const;

const togetherGradient = 'linear-gradient(90deg, #F5FAFF 0%, #D6EDFF 100%)';
const featureCardColors = {
  saved: {
    background: '#ECE5F7',
    pressed: '#E3D8F2',
    motif: '#75539C',
    symbol: 'bookmark',
  },
  custom: {
    background: '#E2EEDB',
    pressed: '#D3E5C8',
    motif: '#4D703E',
    symbol: 'edit',
  },
} as const;

const togetherHearts = [
  { left: '-4%', top: '42%', size: 56, angle: '-24deg' },
  { left: '6%', top: '-19%', size: 34, angle: '18deg' },
  { left: '15%', top: '57%', size: 15, angle: '16deg' },
  { left: '23%', top: '12%', size: 21, angle: '-18deg' },
  { left: '29%', top: '68%', size: 47, angle: '23deg' },
  { left: '40%', top: '-14%', size: 54, angle: '-20deg' },
  { left: '49%', top: '57%', size: 18, angle: '15deg' },
  { left: '59%', top: '23%', size: 28, angle: '24deg' },
  { left: '67%', top: '59%', size: 53, angle: '-21deg' },
  { left: '76%', top: '-13%', size: 36, angle: '-13deg' },
  { left: '87%', top: '65%', size: 17, angle: '20deg' },
  { left: '93%', top: '27%', size: 46, angle: '23deg' },
] as const;

export default function CollectionsScreen() {
  const theme = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const tabBarHeight = useBottomTabBarHeight();

  const { saved, custom } = useLibrary();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView ref={scrollRef}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        scrollIndicatorInsets={{ bottom: tabBarHeight }}
        contentContainerStyle={[styles.content, { paddingBottom: Spacing.three + tabBarHeight }]}>
        <ProfileButton />
        <CollectionsCard />

        <View style={styles.featureCards}>
          <CollectionTile href="/play/saved" label="Saved" icon="saved" count={saved.length} />
          <CollectionTile href="/play/custom" label="Our questions" icon="custom" count={custom.length} />
        </View>
        <View>
          <CollectionRow label={games.choices.title} icon="choices" onPress={() => router.push('/play/choices')} />
          <CollectionRow divider label={games.guesses.title} icon="guesses" onPress={() => router.push('/play/guesses')} />
          <CollectionRow divider label={games.stories.title} icon="stories" onPress={() => router.push('/play/stories')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function CollectionTile({ href, label, icon, count }: {
  href: Href;
  label: string;
  icon: 'saved' | 'custom';
  count?: number;
}) {
  const theme = useTheme();
  const value = count?.toLocaleString();
  const colors = featureCardColors[icon];

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={value === undefined ? label : `${label}, ${value}`}
      onPress={() => router.push(href)}
      style={({ pressed }) => [
        styles.featureCard,
        { backgroundColor: pressed ? colors.pressed : colors.background },
      ]}>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={styles.featureMotif}>
        <Icon name={colors.symbol} variant="filled" size={116} color={colors.motif} />
      </View>
      <Icon name={icons[icon]} size={26} color={theme.text} />
      <View>
        <ThemedText
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.metricValue, styles.featureValue]}>
          {value ?? '—'}
        </ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary">{label}</ThemedText>
      </View>
    </Pressable>
  );
}

function CollectionsCard() {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const patternHeight = useSharedValue(0);
  const fallProgress = useSharedValue(0);

  useFocusEffect(useCallback(() => {
    if (reduceMotion) return;

    fallProgress.set(withRepeat(withTiming(1, { duration: 7000, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(fallProgress);
      fallProgress.set(0);
    };
  }, [fallProgress, reduceMotion]));

  return (
    <ThemedView type="backgroundElement" style={styles.togetherCard}>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        onLayout={({ nativeEvent }) => patternHeight.set(nativeEvent.layout.height)}
        style={styles.togetherPattern}>
        {togetherHearts.map((heart, index) => (
          <FallingHeart
            key={heart.left}
            heart={heart}
            color={theme.accent}
            // Spread the heights evenly while mixing their order across the card.
            phase={((index * 5) % togetherHearts.length) / togetherHearts.length}
            reduceMotion={reduceMotion}
            patternHeight={patternHeight}
            fallProgress={fallProgress}
          />
        ))}
      </View>
      <ThemedText style={styles.togetherTitle}>Our collections</ThemedText>
      <ThemedText themeColor="textSecondary">Save a favorite or write your own question.</ThemedText>
    </ThemedView>
  );
}

function FallingHeart({ heart, color, phase, reduceMotion, patternHeight, fallProgress }: {
  heart: typeof togetherHearts[number];
  color: string;
  phase: number;
  reduceMotion: boolean;
  patternHeight: SharedValue<number>;
  fallProgress: SharedValue<number>;
}) {
  const { left, top, size, angle } = heart;
  const initialPosition = parseFloat(top) / 100;
  const animatedStyle = useAnimatedStyle(() => {
    const height = patternHeight.get();
    if (reduceMotion || height === 0) {
      return { transform: [{ translateY: 0 }, { rotate: angle }] };
    }

    // All hearts travel the same distance so they stay evenly spaced as they wrap.
    const topPadding = 68;
    const bottomPadding = 12;
    const distance = height + topPadding + bottomPadding;
    const y = ((phase + fallProgress.get()) % 1) * distance - topPadding;
    const translateY = y - initialPosition * height;
    return { transform: [{ translateY }, { rotate: angle }] };
  });

  return (
    <Animated.View style={[{ position: 'absolute', left, top }, animatedStyle]}>
      <Icon name={icons.stories} variant="filled" size={size} color={color} />
    </Animated.View>
  );
}

function CollectionRow({ label, count, icon, onPress, divider }: {
  label: string;
  count?: number;
  icon: 'guesses' | 'stories' | 'choices' | 'together';
  onPress: () => void;
  divider?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={count === undefined ? label : `${label}, ${count} ${count === 1 ? 'question' : 'questions'}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressedRow]}>
      {divider && <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />}
      <Icon name={icons[icon]} variant="filled" color={collectionIconColors[icon]} />
      <ThemedText type="button" style={styles.fill}>{label}</ThemedText>
      {count !== undefined && <ThemedText type="small" themeColor="textSecondary">{count.toLocaleString()}</ThemedText>}
      <Icon name="chevron" size={20} color={theme.iconMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  fill: { flex: 1 },
  featureCards: { width: '100%', flexDirection: 'row', gap: Spacing.two + Spacing.one },
  featureCard: { flex: 1, minWidth: 0, alignSelf: 'flex-start', aspectRatio: 1, justifyContent: 'space-between',
    padding: Spacing.three, borderRadius: Spacing.four, overflow: 'hidden' },
  featureMotif: { position: 'absolute', right: '-10%', top: '14%', opacity: 0.16, transform: [{ rotate: '13deg' }] },
  featureValue: { fontSize: 44, lineHeight: 50 },
  togetherCard: {
    padding: Spacing.three,
    borderRadius: Spacing.four,
    overflow: 'hidden',
    backgroundColor: '#E6F4FF',
    ...(Platform.OS === 'web'
      ? { backgroundImage: togetherGradient }
      : { experimental_backgroundImage: togetherGradient }),
  },
  togetherPattern: { ...StyleSheet.absoluteFill, opacity: 0.08 },
  togetherTitle: { fontSize: 23, lineHeight: 28, fontWeight: '800' },
  togetherDuration: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline',
    columnGap: Spacing.three, rowGap: Spacing.one, marginTop: Spacing.two,
  },
  durationUnit: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.one },
  togetherState: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  metricValue: { fontSize: 36, lineHeight: 43, fontWeight: '800', fontVariant: ['tabular-nums'] },
  section: { gap: Spacing.two },
  row: { minHeight: 56, flexDirection: 'row', gap: Spacing.three, alignItems: 'center', paddingVertical: Spacing.two, paddingHorizontal: Spacing.two },
  rowDivider: { position: 'absolute', top: 0, start: Spacing.two + iconTokens.standardSize + Spacing.three, end: Spacing.two, height: StyleSheet.hairlineWidth, opacity: 0.65 },
  pressedRow: { opacity: 0.65 },
  sectionLabel: { paddingHorizontal: Spacing.two },
});
