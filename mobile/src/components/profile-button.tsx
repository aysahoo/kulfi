import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { useIconPress } from '@/components/icons/motion';
import { ProfileAvatar } from '@/components/profile-avatar';
import { ThemedText } from '@/components/themed-text';

export function ProfileButton() {
  const press = useIconPress();
  const firstName = 'Miliyo';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={firstName ? `${firstName}’s profile` : 'Profile'}
      onPress={() => router.navigate('/profile')}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={styles.profileButton}>
      <Animated.View style={[styles.avatar, press.style]}>
        <ProfileAvatar size={36} />
      </Animated.View>
      {firstName ? (
        <ThemedText numberOfLines={1} style={styles.name}>
          {firstName}
        </ThemedText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  profileButton: { alignSelf: 'flex-start', flexShrink: 1, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  name: { flexShrink: 1, fontSize: 20, lineHeight: 26, fontWeight: 700 },
});
