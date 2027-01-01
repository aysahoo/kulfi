import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

import { Icon, type IconProps } from './icon';
import { useIconPress } from './motion';

type IconButtonProps = Pick<IconProps, 'name' | 'color' | 'size' | 'variant'> & {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  backgroundColor?: string;
};

export function IconButton({
  label, onPress, disabled, backgroundColor, ...icon
}: IconButtonProps) {
  const press = useIconPress();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={({ pressed }) => [styles.button, { backgroundColor }, pressed && styles.pressed, disabled && styles.disabled]}>
      <Animated.View pointerEvents="none" style={press.style}>
        <Icon {...icon} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: Colors.sky + '32' },
  disabled: { opacity: 0.45 },
});
