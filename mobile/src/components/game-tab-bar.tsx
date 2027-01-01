import * as Haptics from 'expo-haptics';
import { type BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon, type IconName, iconMotion } from '@/components/icons';
import { iconTiming, useIconPress } from '@/components/icons/motion';
import { themed, useTheme } from '@/hooks/use-theme';

const tabIconSize = 30;
const navIcons = { index: 'heart', profile: 'profile' } as const;

function tapFeedback() {
  if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
}

function Tab({ name, label, selected, onPress, onLongPress }: {
  name: IconName;
  label: string;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const colors = useTheme();
  const styles = useStyles();
  const press = useIconPress();
  const progress = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    progress.set(withTiming(selected ? 1 : 0, iconTiming(iconMotion.selection)));
  }, [progress, selected]);
  const outline = useAnimatedStyle(() => ({ opacity: 1 - progress.get() }));
  const filled = useAnimatedStyle(() => ({ opacity: progress.get() }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={selected}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={styles.tab}>
      <Animated.View pointerEvents="none" style={press.style}>
        <Animated.View style={outline}>
          <Icon name={name} color={colors.iconMuted} size={tabIconSize} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, filled]}>
          <Icon name={name} color={colors.primary} variant="filled" size={tabIconSize} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

export function GameTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const colors = useTheme();
  const styles = useStyles();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, {
      paddingBottom: Math.max(0, insets.bottom - 10),
      paddingLeft: insets.left,
      paddingRight: insets.right,
    }]}>
      <View style={styles.tab} accessible accessibilityRole="tab" accessibilityLabel="Earth"
        aria-disabled aria-selected={false}>
        <Icon name="earth" color={colors.iconMuted} size={tabIconSize} />
      </View>
      {state.routes.map((route, index) => {
        if (route.name !== 'index' && route.name !== 'profile') return null;
        const selected = state.index === index || (route.name === 'index' && state.routes[state.index].name === 'search');
        return (
          <Tab
            key={route.key}
            name={navIcons[route.name]}
            label={descriptors[route.key].options.title ?? route.name}
            selected={selected}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!selected && !event.defaultPrevented) {
                tapFeedback();
                navigateToTab(route.key);
              }
            }}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
          />
        );
      })}
    </View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  tab: { width: '25%', maxWidth: 120, height: 64, justifyContent: 'center', alignItems: 'center' },
}));
