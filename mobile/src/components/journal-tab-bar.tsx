import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from 'expo-router/js-tabs';
import { use, useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon, type IconName, iconMotion } from '@/components/icons';
import { iconTiming, useIconPress } from '@/components/icons/motion';

const active = '#090909';
const inactive = '#B5B5B7';
const pillHeight = 48;
const tabWidth = 76;
const tabIconSize = 24;
const addDiameter = 46;
const addGap = 8;
const edgeInset = 20;
const barTop = 8;
// Room kept free on each side of the pill so it stays centred and never runs under the add button.
const sideClearance = edgeInset + addDiameter + addGap;
const navIcons = { calendar: 'calendar', '(games)': 'heart', collections: 'collections' } as const;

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
      accessibilityState={{ selected }}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={styles.tab}>
      <Animated.View pointerEvents="none" style={press.style}>
        <Animated.View style={outline}>
          <Icon name={name} color={inactive} size={tabIconSize} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, filled]}>
          <Icon name={name} color={active} variant="filled" size={tabIconSize} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function AddPromptButton() {
  const press = useIconPress(0.93);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add question"
      onPress={() => {
        tapFeedback();
        router.navigate('/new-question');
      }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={styles.addTarget}>
      <Animated.View pointerEvents="none" style={[styles.addCircle, press.style]}>
        <Icon name="add" color="#FFFFFF" size={23} strokeWidth={2.6} />
      </Animated.View>
    </Pressable>
  );
}

export function JournalTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const onHeightChange = use(BottomTabBarHeightCallbackContext);
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  return (
    // A floating pill with the add button docked beside it. It sits over the screens, so content
    // scrolls underneath; screens pad by useBottomTabBarHeight(), which this layout reports.
    <View
      pointerEvents="box-none"
      onLayout={({ nativeEvent }) => onHeightChange?.(nativeEvent.layout.height)}
      style={[styles.bar, {
        paddingBottom: Math.max(12, insets.bottom - 2),
        paddingLeft: insets.left + sideClearance,
        paddingRight: insets.right + sideClearance,
      }]}>
      <View accessibilityRole="tablist" style={styles.pill}>
        {state.routes.map((route, index) => {
          if (route.name !== 'calendar' && route.name !== '(games)' && route.name !== 'collections') return null;
          const selected = state.index === index;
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
      {!keyboardVisible && (
        <View style={[styles.addDock, { right: insets.right + edgeInset }]}>
          <AddPromptButton />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    paddingTop: barTop, flexDirection: 'row', justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    flexShrink: 1,
    borderRadius: pillHeight / 2,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 6px 20px rgba(9, 9, 9, 0.10), 0 0 0 0.5px rgba(9, 9, 9, 0.06)',
  },
  tab: { width: tabWidth, flexShrink: 1, height: pillHeight, justifyContent: 'center', alignItems: 'center' },
  addDock: { position: 'absolute', top: barTop + (pillHeight - addDiameter) / 2 },
  addTarget: { width: addDiameter, height: addDiameter, borderRadius: addDiameter / 2 },
  addCircle: {
    width: addDiameter,
    height: addDiameter,
    borderRadius: addDiameter / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: active,
    boxShadow: '0 3px 10px rgba(9, 9, 9, 0.14)',
  },
});
