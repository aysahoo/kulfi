import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { themed } from '@/hooks/use-theme';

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
  const styles = useStyles();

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

const useStyles = themed(colors => StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.backgroundSelected },
  disabled: { opacity: 0.45 },
}));
