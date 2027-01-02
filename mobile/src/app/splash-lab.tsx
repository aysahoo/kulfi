import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { SplashAnimationComparison } from '@/components/splash-animation-preview';
import { defaultSplash, SplashArtwork } from '@/components/splash-artwork';
import { ThemedText, useRoundedFont } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { themed, useAppearanceScheme } from '@/hooks/use-theme';
import { appIcons, getAppIconImage, type IconName } from '@/lib/app-icons';

const previewMaxWidth = 560;
const previewGap = Spacing.three;
const previewPadding = 20;
const sections = ['Artwork', 'Animations'] as const;

export default function SplashLabScreen() {
  const keyboardAppearance = useAppearanceScheme();
  const styles = useStyles();
  const inputFont = useRoundedFont(700);
  const { width } = useWindowDimensions();
  const [section, setSection] = useState<(typeof sections)[number]>('Artwork');
  const [iconName, setIconName] = useState<IconName>('default');
  const [background, setBackground] = useState(defaultSplash.backgroundColor);
  const [size, setSize] = useState(String(defaultSplash.iconSize));
  const [replay, setReplay] = useState(0);
  const scale = (Math.min(width, previewMaxWidth) - 2 * previewPadding - previewGap) / 2 / 390;
  const validBackground = /^#[0-9a-f]{6}$/i.test(background);
  const validSize = /^\d+$/.test(size) && Number(size) >= 24 && Number(size) <= 240;
  const draft = {
    image: iconName === 'default' ? defaultSplash.image : getAppIconImage(iconName),
    backgroundColor: validBackground ? background : defaultSplash.backgroundColor,
    iconSize: validSize ? Number(size) : defaultSplash.iconSize,
  };
  const draftPreview = replay > 0 ? defaultSplash : draft;

  useEffect(() => {
    if (!replay) return;
    const timer = setTimeout(() => setReplay(0), 650);
    return () => clearTimeout(timer);
  }, [replay]);

  function resetDraft() {
    setIconName('default');
    setBackground(defaultSplash.backgroundColor);
    setSize(String(defaultSplash.iconSize));
    setReplay(0);
  }

  return (
    <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={styles.options}>
        {sections.map((name) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityState={{ selected: section === name }}
            onPress={() => setSection(name)}
            style={({ pressed }) => [styles.button, pressed && styles.pressed, section === name && styles.selected]}>
            <ThemedText type="smallBold" themeColor={section === name ? 'selectedText' : 'text'}>{name}</ThemedText>
          </Pressable>
        ))}
      </View>
      {section === 'Animations' ? <SplashAnimationComparison iconScale={scale} /> : (
        <>
          <View style={styles.comparison}>
            <View style={styles.column}>
              <ThemedText type="smallBold">Current default</ThemedText>
              <View style={styles.preview}>
                <SplashArtwork {...defaultSplash} iconSize={defaultSplash.iconSize * scale} />
              </View>
            </View>
            <View style={styles.column}>
              <ThemedText type="smallBold">Draft</ThemedText>
              <View style={styles.preview}>
                <SplashArtwork {...draftPreview} iconSize={draftPreview.iconSize * scale} />
              </View>
            </View>
          </View>
          <View style={styles.options}>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.button, pressed && styles.pressed]} onPress={() => setReplay((count) => count + 1)}>
              <ThemedText type="smallBold">Replay handoff</ThemedText>
            </Pressable>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.button, pressed && styles.pressed]} onPress={resetDraft}>
              <ThemedText type="smallBold">Reset draft</ThemedText>
            </Pressable>
          </View>
          <View style={styles.comparison}>
            <View style={styles.column}>
              <ThemedText type="smallBold">Background hex</ThemedText>
              <TextInput keyboardAppearance={keyboardAppearance}
                accessibilityLabel="Background hex"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={7}
                onChangeText={setBackground}
                style={[styles.input, inputFont]}
                value={background}
              />
              {!validBackground && <ThemedText type="small" themeColor="error">Use a color like #141516.</ThemedText>}
            </View>
            <View style={styles.column}>
              <ThemedText type="smallBold">Icon size (pt)</ThemedText>
              <TextInput keyboardAppearance={keyboardAppearance}
                accessibilityLabel="Icon size in points"
                keyboardType="number-pad"
                maxLength={3}
                onChangeText={setSize}
                style={[styles.input, inputFont]}
                value={size}
              />
              {!validSize && <ThemedText type="small" themeColor="error">Enter 24–240.</ThemedText>}
            </View>
          </View>
          <View style={styles.column}>
            <ThemedText type="smallBold">Draft icon</ThemedText>
            <View style={styles.options}>
              {appIcons.map(({ name, label }) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityState={{ selected: iconName === name }}
                  onPress={() => setIconName(name)}
                  style={({ pressed }) => [styles.button, pressed && styles.pressed, iconName === name && styles.selected]}>
                  <ThemedText type="smallBold">{label}</ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    width: '100%',
    maxWidth: previewMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: previewPadding,
    paddingVertical: Spacing.four,
    gap: Spacing.four,
  },
  comparison: { flexDirection: 'row', gap: previewGap },
  column: { flex: 1, gap: Spacing.two },
  preview: { aspectRatio: 390 / 844, borderRadius: 20, overflow: 'hidden' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  button: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
    borderBottomWidth: 4, borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 16,
  },
  pressed: { transform: [{ translateY: 2 }] },
  selected: { borderColor: colors.accent, backgroundColor: colors.backgroundSelected },
  input: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 16,
    color: colors.text,
    fontSize: 16,
  },
}));
