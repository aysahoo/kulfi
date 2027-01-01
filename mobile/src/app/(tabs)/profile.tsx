import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettingsRow } from '@/components/app-settings';
import { Icon } from '@/components/icons';
import { IconButton } from '@/components/icons/icon-button';
import { ProfileAvatar, profileAvatarSize } from '@/components/profile-avatar';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { appIconQueryOptions, getAppIconImage, supportsAppIconPlatform } from '@/lib/app-icons';

export default function Profile() {
  const theme = useTheme();
  const currentIcon = useQuery({ ...appIconQueryOptions, enabled: supportsAppIconPlatform });

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.back}>
          <IconButton name="back" label="Back to games" color={theme.iconMuted} onPress={() => router.navigate('/')} />
        </View>
        <ThemedText accessibilityRole="header" type="pageTitle">Profile</ThemedText>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatars}>
          <View style={styles.person}>
            <ProfileAvatar />
            <ThemedText type="button" style={styles.personLabel}>Kulfi</ThemedText>
          </View>
          <View style={styles.person} accessible accessibilityRole="button" accessibilityState={{ disabled: true }}
            accessibilityLabel="Invite your partner, coming soon">
            <View style={[styles.inviteAvatar, { borderColor: theme.iconMuted }]}>
              <Icon name="add" size={26} color={theme.iconMuted} />
            </View>
            <ThemedText type="smallBold" style={styles.personLabel}>Invite your partner</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">Coming soon</ThemedText>
          </View>
        </View>
        {supportsAppIconPlatform && (
          <SettingsRow icon="appIcon" title="App Icon" opensPage onPress={() => router.push('/app-icon')}>
            {currentIcon.data && <Image source={getAppIconImage(currentIcon.data.name)} style={styles.iconPreview} />}
          </SettingsRow>
        )}
        {__DEV__ && <>
          <SettingsRow divider={supportsAppIconPlatform} icon="gallery" title="Icon gallery" opensPage onPress={() => router.push('/icon-gallery')} />
          <SettingsRow divider icon="appIcon" title="Splash Lab" opensPage onPress={() => router.push('/splash-lab')} />
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: Spacing.three },
  content: { width: '100%', alignSelf: 'center', maxWidth: 560, paddingHorizontal: Spacing.four, paddingVertical: Spacing.five },
  avatars: { backgroundColor: Colors.backgroundSelected, borderRadius: 24, paddingHorizontal: 10, paddingVertical: 24, flexDirection: 'row', justifyContent: 'center', gap: Spacing.three, marginBottom: Spacing.four },
  person: { flexShrink: 1, alignItems: 'center', width: 132, gap: Spacing.two },
  personLabel: { textAlign: 'center' },
  inviteAvatar: {
    width: profileAvatarSize, height: profileAvatarSize, borderRadius: profileAvatarSize / 2,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed', backgroundColor: Colors.background,
  },
  iconPreview: { width: 36, height: 36, borderRadius: 10 },
});
