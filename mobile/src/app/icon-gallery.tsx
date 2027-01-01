import { router } from 'expo-router';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, iconTokens, type IconName } from '@/components/icons';
import { IconButton } from '@/components/icons/icon-button';
import { iconShapes } from '@/components/icons/shapes';
import { ThemedText } from '@/components/themed-text';
import { SheetColors, Spacing } from '@/constants/theme';

const sizes = [16, iconTokens.standardSize, iconTokens.navigationSize];
const names = Object.keys(iconShapes) as IconName[];

function closeGallery() {
  if (router.canGoBack()) router.back();
  else router.replace({ pathname: '/profile', params: { section: 'settings' } });
}

export default function IconGalleryScreen() {
  return (
    <SafeAreaView
      edges={Platform.OS === 'ios' ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}
      onAccessibilityEscape={closeGallery}
      style={styles.screen}>
      <View style={styles.header}>
        <ThemedText accessibilityRole="header" type="button" style={styles.title}>Icon gallery</ThemedText>
        <IconButton name="close" color={SheetColors.text} label="Close icon gallery" onPress={closeGallery} />
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ThemedText type="small" style={styles.caption}>Outline and filled at 16, 24, and 28 pt</ThemedText>
        {names.map((name) => (
          <View key={name} style={styles.row}>
            <ThemedText type="smallBold" style={styles.label}>{name}</ThemedText>
            <View style={styles.samples}>
              <View style={styles.sample}>
                {sizes.map((size) => <Icon key={size} name={name} size={size} color={SheetColors.text} />)}
              </View>
              <View style={styles.sample}>
                {'filled' in iconShapes[name]
                  ? sizes.map((size) => <Icon key={size} name={name} variant="filled" size={size} color={SheetColors.text} />)
                  : <ThemedText type="small" style={styles.caption}>Outline only</ThemedText>}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SheetColors.background, paddingTop: Platform.OS === 'ios' ? Spacing.four : 0 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingLeft: Spacing.four, paddingRight: Spacing.two, gap: Spacing.two,
  },
  title: { flexShrink: 1, color: SheetColors.text, fontWeight: '900', fontSize: 25, lineHeight: 32 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing.four, paddingVertical: Spacing.two, paddingBottom: Spacing.four, gap: Spacing.three },
  label: { color: SheetColors.text },
  caption: { color: SheetColors.textSecondary },
  row: { gap: Spacing.one },
  samples: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  sample: {
    flexGrow: 1, flexBasis: 114, minHeight: 52, borderRadius: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly',
    backgroundColor: SheetColors.backgroundElement,
  },
});
