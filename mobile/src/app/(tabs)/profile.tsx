import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useContext, useState } from 'react';
import { Pressable, StyleSheet, Switch, useWindowDimensions, View } from 'react-native';

import { NavigationRow } from '@/components/app-settings';
import { Icon } from '@/components/icons';
import { PartnerAvatar, ProfileAvatar } from '@/components/profile-avatar';
import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCouple } from '@/hooks/use-couple';
import { usePartnerPresence } from '@/hooks/use-partner-presence';
import { AppearanceContext, themed, useTheme } from '@/hooks/use-theme';
import { appIconQueryOptions, getAppIconImage, supportsAppIconPlatform } from '@/lib/app-icons';

export default function Profile() {
  const { first, second } = useCouple();
  const { online, setPreviewOnline } = usePartnerPresence();
  const { preference, select } = useContext(AppearanceContext);
  const [showDeveloper, setShowDeveloper] = useState(false);
  const colors = useTheme();
  const styles = useStyles();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < Math.max(320, 104 + 200 * fontScale) || fontScale > 1.5;
  const stackOptions = width < 60 + 260 * fontScale || fontScale > 1.3;
  const size = width < 360 ? 68 : 80;
  const currentIcon = useQuery({ ...appIconQueryOptions, enabled: supportsAppIconPlatform });

  return (
    <TabScreen title="Profile" action="close" label="Back to games" onPress={() => router.navigate('/')}>
      <View style={styles.content}>
        <View style={[styles.avatars, stacked && styles.stacked]}>
          <View style={[styles.person, !stacked && styles.column]}>
            <ProfileAvatar size={size} framed={false} />
            <View>
              <ThemedText type="button" style={styles.name}>{first || 'Miliyo'}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.caption}>You</ThemedText>
            </View>
          </View>
          {!stacked && (
            <View style={{ height: size, justifyContent: 'center' }}>
              <Icon name="heart" variant="filled" color={colors.heart} size={24} />
            </View>
          )}
          <View style={[styles.person, !stacked && styles.column]} accessible>
            <PartnerAvatar size={size} />
            <View>
              <ThemedText type="button" style={styles.name}>{second || 'Partner'}</ThemedText>
              {online !== null && (
                <ThemedText type="small" themeColor="textSecondary" style={styles.caption}>
                  {online ? 'Online' : 'Offline'}
                </ThemedText>
              )}
            </View>
          </View>
        </View>
        <NavigationRow plain icon="heart" title="Names & anniversary" onPress={() => router.push('/couple')} />
        <View style={styles.section}>
          <ThemedText accessibilityRole="header" type="pageTitle">Appearance</ThemedText>
          <View accessibilityRole="radiogroup" accessibilityLabel="Appearance"
            style={[styles.options, stackOptions && styles.stackedOptions]}>
            {(['system', 'light', 'dark'] as const).map(value => {
              const checked = value === preference;
              return (
                <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked }}
                  onPress={() => select(value)}
                  style={({ pressed }) => [styles.option, !stackOptions && styles.equalWidth, checked && styles.selected, pressed && styles.pressed]}>
                  <ThemedText type="button" themeColor={checked ? 'selectedText' : 'textSecondary'}>
                    {value[0].toUpperCase() + value.slice(1)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          {supportsAppIconPlatform && (
            <NavigationRow plain title="App icon" onPress={() => router.push('/app-icon')}
              icon={currentIcon.data
                ? <Image accessible={false} source={getAppIconImage(currentIcon.data.name)} style={styles.iconPreview} />
                : 'appIcon'} />
          )}
        </View>
        {__DEV__ && (
          <View style={styles.developer}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: showDeveloper }}
              onPress={() => setShowDeveloper(open => !open)}
              style={({ pressed }) => [styles.disclosure, pressed && styles.pressed]}>
              <ThemedText type="button" themeColor="textSecondary">Developer</ThemedText>
              <Icon name={showDeveloper ? 'chevronUp' : 'chevronDown'} size={20} color={colors.iconMuted} />
            </Pressable>
            {showDeveloper && (
              <>
                <View style={styles.disclosure}>
                  <ThemedText type="button" style={styles.previewLabel}>Preview partner online</ThemedText>
                  <Switch accessibilityLabel="Preview partner online" value={online === true}
                    onValueChange={setPreviewOnline} hitSlop={8} />
                </View>
                <NavigationRow plain icon="gallery" title="Icon gallery" onPress={() => router.push('/icon-gallery')} />
                <NavigationRow plain icon="play" title="Splash Lab" onPress={() => router.push('/splash-lab')} />
              </>
            )}
          </View>
        )}
      </View>
    </TabScreen>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  content: { marginTop: 6, gap: Spacing.four },
  avatars: {
    backgroundColor: colors.primaryTint, borderRadius: 20, paddingHorizontal: 12, paddingVertical: Spacing.three,
    flexDirection: 'row', justifyContent: 'center', gap: Spacing.two,
  },
  stacked: { flexDirection: 'column', gap: Spacing.four },
  person: { alignItems: 'center', gap: Spacing.two },
  column: { flex: 1, maxWidth: 160 },
  name: { textAlign: 'center', fontWeight: '900' },
  caption: { textAlign: 'center' },
  previewLabel: { flexShrink: 1, marginRight: 12 },
  options: { flexDirection: 'row', padding: 4, gap: 2, borderRadius: 16, backgroundColor: colors.backgroundElement },
  stackedOptions: { flexDirection: 'column' },
  equalWidth: { flex: 1 },
  option: {
    minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, paddingVertical: 8,
  },
  selected: { backgroundColor: colors.backgroundSelected },
  pressed: { opacity: 0.7 },
  developer: { paddingTop: 8 },
  disclosure: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 8,
  },
  section: { gap: 12 },
  iconPreview: { width: 36, height: 36, borderRadius: 10 },
}));
