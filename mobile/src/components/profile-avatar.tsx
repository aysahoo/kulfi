import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons';
import { themed, useTheme } from '@/hooks/use-theme';

export const profileAvatarSize = 104;

export function ProfileAvatar({ uri, size = profileAvatarSize, partner = false }: {
  uri?: string | null;
  size?: number;
  partner?: boolean;
}) {
  const colors = useTheme();
  const styles = useStyles();
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.avatar, {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: partner ? colors.secondary : colors.primary,
      }]}>
      <Icon name="avatarSpark" variant="filled" color="#FFFFFF" size={Math.round(size * 0.58)} />
      {!!uri && (
        <Image source={uri} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />
      )}
    </View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  avatar: { borderWidth: 3, borderColor: colors.background, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
}));
