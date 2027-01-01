import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { Icon, iconTokens, type IconName } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function NavigationRow({ icon, title, detail, onPress, disabled, accessibilityLabel, accessibilityHint, children }: {
  icon: IconName;
  title: string;
  detail?: string;
  onPress: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  children?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}>
      <View style={styles.icon}>
        <Icon name={icon} size={iconTokens.standardSize} color={theme.accent} />
      </View>
      <View style={styles.rowLabel}>
        <ThemedText type="button">{title}</ThemedText>
        {!!detail && <ThemedText type="small" themeColor="textSecondary">{detail}</ThemedText>}
      </View>
      {children}
      <Icon name="chevron" size={20} color={theme.iconMuted} />
    </Pressable>
  );
}

const iconBoxSize = 40;
const styles = StyleSheet.create({
  icon: {
    width: iconBoxSize, height: iconBoxSize, borderRadius: 12, backgroundColor: Colors.backgroundSelected,
    alignItems: 'center', justifyContent: 'center',
  },
  row: {
    minHeight: 68, borderRadius: 20, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.background, borderColor: Colors.border, borderWidth: 2, borderBottomWidth: 5,
  },
  rowLabel: { flex: 1, gap: Spacing.one },
  pressed: { backgroundColor: Colors.backgroundSelected, transform: [{ translateY: 3 }] },
  disabled: { opacity: 0.45 },
});
