import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useContext } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { NavigationRow } from '@/components/app-settings';
import { Icon } from '@/components/icons';
import { ProfileAvatar, profileAvatarSize } from '@/components/profile-avatar';
import { TabScreen } from '@/components/tab-screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { AppearanceContext, themed, useTheme } from '@/hooks/use-theme';
import { appIconQueryOptions, getAppIconImage, supportsAppIconPlatform } from '@/lib/app-icons';

export default function Profile() {
  const { preference, select } = useContext(AppearanceContext);
  const colors = useTheme();
  const styles = useStyles();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 320 || fontScale > 1.5;
  const stackOptions = width < 52 + 260 * fontScale || fontScale > 1.3;
  const size = width < 360 ? 88 : profileAvatarSize;
  const currentIcon = useQuery({ ...appIconQueryOptions, enabled: supportsAppIconPlatform });

  return (
    <TabScreen title="Profile" action="close" label="Back to games" onPress={() => router.navigate('/')}>
      <View style={styles.content}>
        <View style={[styles.avatars, stacked && styles.stacked]}>
          <View style={[styles.person, !stacked && styles.column]}>
            <ProfileAvatar size={size} />
            <ThemedText type="button" style={styles.name}>Kulfi</ThemedText>
          </View>
          {!stacked && (
            <View style={{ height: size, justifyContent: 'center' }}>
              <Icon name="heart" variant="filled" color={colors.heart} size={28} />
            </View>
          )}
          <View style={[styles.person, !stacked && styles.column]} accessible accessibilityRole="button"
            accessibilityState={{ disabled: true }} accessibilityLabel="Invite your partner, coming soon">
            <View style={[styles.inviteAvatar, { width: size, height: size, borderRadius: size / 2 }]}>
              <Icon name="add" size={28} color={colors.iconMuted} />
            </View>
            <View>
              <ThemedText type="button" themeColor="textSecondary" style={styles.name}>Partner</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.caption}>Coming soon</ThemedText>
            </View>
          </View>
        </View>
        <View style={styles.section}>
          <ThemedText accessibilityRole="header" type="pageTitle">Settings</ThemedText>
          <ThemedText type="button">Appearance</ThemedText>
          <View accessibilityRole="radiogroup" accessibilityLabel="Appearance"
            style={[styles.options, stackOptions && styles.stackedOptions]}>
            {(['system', 'light', 'dark'] as const).map(value => {
              const checked = value === preference;
              return (
                <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked }}
                  onPress={() => select(value)}
                  style={({ pressed }) => [styles.option, !stackOptions && styles.equalWidth, (pressed || checked) && styles.selected]}>
                  {checked && <Icon name="check" size={16} color={colors.accent} />}
                  <ThemedText type="button" themeColor={checked ? 'selectedText' : 'text'}>
                    {value[0].toUpperCase() + value.slice(1)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          {supportsAppIconPlatform && (
            <NavigationRow icon="appIcon" title="App icon" onPress={() => router.push('/app-icon')}>
              {currentIcon.data && <Image accessible={false} source={getAppIconImage(currentIcon.data.name)} style={styles.iconPreview} />}
            </NavigationRow>
          )}
        </View>
        {__DEV__ && (
          <View style={styles.section}>
            <ThemedText accessibilityRole="header" type="pageTitle">Developer</ThemedText>
            <NavigationRow icon="gallery" title="Icon gallery" onPress={() => router.push('/icon-gallery')} />
            <NavigationRow icon="play" title="Splash Lab" onPress={() => router.push('/splash-lab')} />
          </View>
        )}
      </View>
    </TabScreen>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  content: { marginTop: 6, gap: Spacing.four },
  avatars: {
    backgroundColor: colors.primaryTint, borderRadius: 20, paddingHorizontal: 12, paddingVertical: Spacing.four,
    flexDirection: 'row', justifyContent: 'center', gap: Spacing.two,
  },
  stacked: { flexDirection: 'column', gap: Spacing.four },
  person: { alignItems: 'center', gap: Spacing.two },
  column: { flex: 1, maxWidth: 160 },
  name: { textAlign: 'center', fontWeight: '900' },
  caption: { textAlign: 'center' },
  inviteAvatar: {
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed',
    borderColor: colors.iconMuted, backgroundColor: colors.background,
  },
  options: { flexDirection: 'row', gap: 6 },
  stackedOptions: { flexDirection: 'column' },
  equalWidth: { flex: 1 },
  option: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, borderRadius: 16, borderWidth: 2, borderColor: colors.border, paddingVertical: 8,
  },
  selected: { backgroundColor: colors.backgroundSelected, borderColor: colors.accent },
  section: { gap: 12 },
  iconPreview: { width: 36, height: 36, borderRadius: 10 },
}));
