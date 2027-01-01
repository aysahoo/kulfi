import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, PanResponder, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icons';
import { SettingsSheet } from '@/components/settings-sheet';
import { ThemedText } from '@/components/themed-text';
import { Colors, SheetColors, Spacing } from '@/constants/theme';
import { appIcon, appIconQueryOptions, appIcons, setAppIconSelection, type IconName } from '@/lib/app-icons';

type PhotoShortcutResult = 'selected' | 'requires-build' | 'unsupported' | 'cancelled' | 'updated' | 'requested';

const isIOS = Platform.OS === 'ios';
const isAndroid = Platform.OS === 'android';
const isMobile = isIOS || isAndroid;
const dismissDuration = 190;
const shortcutMessages: Partial<Record<PhotoShortcutResult, string>> = {
  requested: 'Confirm in your launcher to add the shortcut.',
  updated: 'Photo shortcut updated.',
  'requires-build': 'A native Kulfi build is required.',
  unsupported: 'Your launcher doesn’t support pinned shortcuts.',
};

function closeAppIconPicker() {
  if (router.canGoBack()) router.back();
  else router.replace({ pathname: '/profile', params: { section: 'settings' } });
}

export default function AppIconScreen() {
  const theme = isMobile ? SheetColors : Colors;
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const selectionColor = isMobile ? theme.text : Colors.accent;
  const textColor = { color: theme.text };
  const linkColor = { color: selectionColor };
  const queryClient = useQueryClient();
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const showShortcutSteps = isIOS && !!customPhoto;
  const currentIcon = useQuery(appIconQueryOptions);
  const changeIcon = useMutation({
    mutationFn: async (name: IconName) => {
      if (!isMobile || !currentIcon.data) throw new Error('App icon changes unavailable');
      return setAppIconSelection(name, currentIcon.data.scope);
    },
    onSuccess: (selection) => queryClient.setQueryData(appIconQueryOptions.queryKey, selection),
  });
  const canChange = isMobile && !!currentIcon.data && !changeIcon.isPending;
  const activeName = currentIcon.data?.name;
  const selectedIcon = appIcons.find(({ name }) => name === activeName)?.name ?? appIcons[0].name;
  const photoShortcut = useMutation({
    mutationFn: async (): Promise<PhotoShortcutResult> => {
      const selection = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        ...(Platform.OS === 'android' && { allowsEditing: true, aspect: [1, 1] }),
        quality: 1,
      });
      const photo = selection.assets?.[0];
      if (selection.canceled || !photo) return 'cancelled';

      setCustomPhoto(photo.uri);
      if (Platform.OS === 'ios') return 'selected';
      if (!appIcon?.canPinPhotoShortcut || !appIcon.pinPhotoShortcut) return 'requires-build';
      if (!(await appIcon.canPinPhotoShortcut())) return 'unsupported';
      const size = Math.min(photo.width, photo.height);
      const image = ImageManipulator.manipulate(photo.uri);
      if (size > 0 && photo.width !== photo.height) {
        image.crop({
          originX: Math.floor((photo.width - size) / 2),
          originY: Math.floor((photo.height - size) / 2),
          width: size,
          height: size,
        });
      }
      image.resize({ width: 256, height: 256 });
      const resized = await (await image.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.9 });
      return appIcon.pinPhotoShortcut(resized.uri);
    },
  });
  const openShortcuts = useMutation({
    mutationFn: () => Linking.openURL('shortcuts://create-shortcut'),
  });
  const shortcutFeedback = photoShortcut.isError
    ? 'Couldn’t use that photo. Try again.'
    : photoShortcut.data && shortcutMessages[photoShortcut.data];
  const sheetHeight = Math.round(height * 0.5);
  const reduceMotion = useReducedMotion();
  const motionEnabled = isAndroid && !reduceMotion;
  const progress = useSharedValue(motionEnabled ? 0 : 1);
  const dragOffset = useSharedValue(0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    progress.set(motionEnabled ? withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }) : 1);
  }, [motionEnabled, progress]);

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(closeAppIconPicker, dismissDuration);
    return () => clearTimeout(timer);
  }, [closing]);

  const dismissSheet = useCallback(() => {
    if (closing) return;
    if (!motionEnabled) {
      closeAppIconPicker();
      return;
    }
    progress.set(withTiming(0, { duration: dismissDuration, easing: Easing.in(Easing.quad) }));
    setClosing(true);
  }, [closing, motionEnabled, progress]);

  const animatedSheet = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetHeight * (1 - progress.get()) + dragOffset.get() }],
  }));
  const animatedBackdrop = useAnimatedStyle(() => ({
    opacity: Math.max(0, progress.get() - dragOffset.get() / Math.max(1, sheetHeight)),
  }));
  const sheetGesture = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) => dy > 8 && dy > Math.abs(dx),
    onPanResponderMove: (_, { dy }) => {
      if (motionEnabled) dragOffset.set(Math.max(0, dy));
    },
    onPanResponderRelease: (_, { dy }) => {
      if (dy > 44) dismissSheet();
      else dragOffset.set(withTiming(0, { duration: 150 }));
    },
    onPanResponderTerminate: () => dragOffset.set(withTiming(0, { duration: 150 })),
  }), [dismissSheet, dragOffset, motionEnabled]);

  const content = (
    <>
      {!isIOS && (
        <View style={[styles.header, !isMobile && styles.pageHeader]}>
          <ThemedText accessibilityRole="header" style={[styles.heading, textColor]}>App Icon</ThemedText>
          {!isMobile && (
            <Pressable accessibilityRole="button" accessibilityLabel="Close app icon picker" onPress={closeAppIconPicker} style={styles.close}>
              <Icon name="close" size={18} color={theme.textSecondary} />
            </Pressable>
          )}
        </View>
      )}
      <View style={styles.gallery}>
        {appIcons.map(({ name, label, image }) => {
          const selected = name === selectedIcon;
          const disabled = !canChange || name === activeName;
          return (
            <Pressable
              key={name}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: selected, disabled }}
              disabled={disabled}
              onPress={() => changeIcon.mutate(name)}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
              <View style={styles.tile}>
                <Image source={image} style={styles.preview} contentFit="cover" accessible={false} />
                {changeIcon.isPending && changeIcon.variables === name && (
                  <View style={styles.pending}>
                    <ActivityIndicator color="#fff" />
                  </View>
                )}
              </View>
              <View
                style={[
                  styles.selectionMarker,
                  { borderColor: selected ? selectionColor : theme.textSecondary },
                  selected && { backgroundColor: selectionColor },
                ]}>
                {selected && (
                  <Icon
                    name="check"
                    size={11}
                    color={theme.background}
                  />
                )}
              </View>
            </Pressable>
          );
        })}
        {isMobile && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Custom Icon"
            accessibilityHint="Opens the photo gallery"
            accessibilityState={{ busy: photoShortcut.isPending }}
            disabled={photoShortcut.isPending}
            onPress={() => {
              openShortcuts.reset();
              photoShortcut.mutate();
            }}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
            <View style={[styles.tile, styles.customTile, { backgroundColor: theme.backgroundSelected }]}>
              {customPhoto && <Image source={customPhoto} style={styles.preview} contentFit="cover" accessible={false} />}
              {photoShortcut.isPending ? (
                <View style={styles.pending}><ActivityIndicator color="#fff" /></View>
              ) : (
                <View style={customPhoto ? [styles.customBadge, { backgroundColor: theme.backgroundSelected }] : undefined}>
                  <Icon name="add" size={customPhoto ? 12 : 24} color={theme.text} />
                </View>
              )}
            </View>
          </Pressable>
        )}
      </View>
      {currentIcon.isPending && <ActivityIndicator color={theme.textSecondary} />}
      {currentIcon.isError && (
        <Pressable accessibilityRole="button" style={styles.note} onPress={() => currentIcon.refetch()}>
          <ThemedText type="linkPrimary" style={linkColor}>Couldn’t load the current icon. Try again.</ThemedText>
        </Pressable>
      )}
      {changeIcon.isError && (
        <ThemedText accessibilityRole="alert" type="small" style={[styles.note, textColor]}>
          Couldn’t change the app icon. Try again.
        </ThemedText>
      )}
      {showShortcutSteps && (
        <View style={[styles.steps, { backgroundColor: theme.backgroundSelected }]}>
          <Pressable accessibilityRole="button" disabled={openShortcuts.isPending} onPress={() => openShortcuts.mutate()} style={styles.openShortcuts}>
            <ThemedText type="linkPrimary" style={linkColor}>Open Shortcuts</ThemedText>
          </Pressable>
          {openShortcuts.isError && (
            <ThemedText accessibilityRole="alert" type="small" style={textColor}>Couldn’t open Shortcuts. Open it from your Home Screen.</ThemedText>
          )}
        </View>
      )}
      {shortcutFeedback && (
        <ThemedText accessibilityRole="alert" type="small" style={[styles.note, textColor]}>{shortcutFeedback}</ThemedText>
      )}
    </>
  );

  if (isIOS) {
    return (
      <SettingsSheet title="App Icon" onClose={closeAppIconPicker}>
        {content}
      </SettingsSheet>
    );
  }

  return (
    <View style={[styles.overlay, !isAndroid && { backgroundColor: theme.background }]}>
      {isAndroid && (
        <Animated.View style={[styles.backdrop, animatedBackdrop]}>
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            onPress={dismissSheet}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
      <Animated.View
        accessibilityViewIsModal={isAndroid}
        onAccessibilityEscape={dismissSheet}
        style={[
          isAndroid ? styles.sheet : styles.page,
          { backgroundColor: theme.background },
          isAndroid && [{ height: sheetHeight }, animatedSheet],
        ]}>
        {isAndroid && (
          <View style={styles.handleArea} {...sheetGesture.panHandlers}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close app icon picker" onPress={dismissSheet} style={styles.handleButton}>
              <View style={[styles.handle, { backgroundColor: theme.textSecondary }]} />
            </Pressable>
          </View>
        )}
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
          {content}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.45)' },
  sheet: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: 'hidden',
  },
  page: { flex: 1 },
  scroll: { flex: 1 },
  handleArea: { alignItems: 'center' },
  handleButton: { minWidth: 56, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 36, height: 4, borderRadius: 2, opacity: 0.6 },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  header: { justifyContent: 'center', paddingHorizontal: Spacing.three },
  pageHeader: { minHeight: 44, paddingHorizontal: 44 },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: 700, textAlign: 'center' },
  close: { position: 'absolute', right: 0, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  note: { paddingHorizontal: Spacing.three },
  gallery: { width: '100%', maxWidth: 440, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', rowGap: Spacing.three, paddingTop: Spacing.one, paddingBottom: Spacing.two },
  option: { width: '25%', paddingHorizontal: Spacing.one, alignItems: 'center', gap: Spacing.two },
  tile: { width: '100%', aspectRatio: 1, borderRadius: 15, overflow: 'hidden' },
  customTile: { alignItems: 'center', justifyContent: 'center' },
  customBadge: { position: 'absolute', right: 4, bottom: 4, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  preview: { ...StyleSheet.absoluteFill },
  pressed: { opacity: 0.72 },
  selectionMarker: { width: 19, height: 19, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pending: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.35)', alignItems: 'center', justifyContent: 'center' },
  steps: { borderRadius: 16, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, gap: Spacing.one },
  openShortcuts: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
});
