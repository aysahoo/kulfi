import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { Icon, iconTokens, type IconName } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { themed, useTheme } from '@/hooks/use-theme';

export function NavigationRow({ icon, title, detail, onPress, disabled, accessibilityLabel, accessibilityHint, plain }: {
  icon: IconName | ReactElement;
  title: string;
  detail?: string;
  onPress: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  plain?: boolean;
}) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, plain && styles.plain, pressed && styles.pressed,
        pressed && !plain && styles.lowered, disabled && styles.disabled]}>
      {typeof icon === 'string' ? (
        <View style={[styles.icon, plain && styles.plainIcon]}>
          <Icon name={icon} size={iconTokens.standardSize} color={theme.accent} />
        </View>
      ) : icon}
      <View style={styles.rowLabel}>
        <ThemedText type="button">{title}</ThemedText>
        {!!detail && <ThemedText type="small" themeColor="textSecondary">{detail}</ThemedText>}
      </View>
      <Icon name="chevron" size={20} color={theme.iconMuted} />
    </Pressable>
  );
}

const iconBoxSize = 40;
const useStyles = themed(colors => StyleSheet.create({
  icon: {
    width: iconBoxSize, height: iconBoxSize, borderRadius: 12, backgroundColor: colors.backgroundSelected,
    alignItems: 'center', justifyContent: 'center',
  },
  row: {
    minHeight: 68, borderRadius: 20, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.background, borderColor: colors.border, borderWidth: 2, borderBottomWidth: 5,
  },
  plain: { minHeight: 56, padding: 8, borderRadius: 14, borderWidth: 0, borderBottomWidth: 0 },
  plainIcon: { width: 36, height: 36, backgroundColor: 'transparent' },
  rowLabel: { flex: 1, gap: Spacing.one },
  pressed: { backgroundColor: colors.backgroundSelected },
  lowered: { transform: [{ translateY: 3 }] },
  disabled: { opacity: 0.45 },
}));
