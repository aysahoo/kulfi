import { router } from 'expo-router';
import { ScrollView } from 'react-native';

import { SettingsRow } from '@/components/app-settings';
import { ProfileAvatar } from '@/components/profile-avatar';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { supportsAppIconPlatform } from '@/lib/app-icons';

export default function Profile() {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{
      width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.four, gap: Spacing.two,
    }}>
      <ProfileAvatar />
      <ThemedText type="subtitle">Kulfi</ThemedText>
      <ThemedText themeColor="textSecondary">Your questions are stored on this device.</ThemedText>
      {supportsAppIconPlatform && <SettingsRow icon="appIcon" title="App icon" opensPage onPress={() => router.push('/app-icon')} />}
      <SettingsRow icon="bookmark" title="Saved questions" opensPage onPress={() => router.push('/play/saved')} />
      <SettingsRow divider icon="edit" title="Our questions" opensPage onPress={() => router.push('/play/custom')} />
      {__DEV__ && <>
        <SettingsRow divider icon="collections" title="Icon gallery" opensPage onPress={() => router.push('/icon-gallery')} />
        <SettingsRow divider icon="appIcon" title="Splash Lab" opensPage onPress={() => router.push('/splash-lab')} />
      </>}
    </ScrollView>
  );
}
