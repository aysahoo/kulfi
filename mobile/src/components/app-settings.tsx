import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { Icon, iconTokens, type IconName } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
export function SettingsRow({ icon, title, detail, divider, opensPage, onPress, disabled, accessibilityLabel, accessibilityHint, children }: {
  icon: IconName;
  title: string;
  detail?: string;
  divider?: boolean;
  opensPage?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  children?: ReactNode;
}) {
  const theme = useTheme();
  const content = (
    <>
      <Icon name={icon} size={settingsIconSize} color={theme.accent} />
      <View style={styles.rowLabel}>
        <ThemedText type="button">{title}</ThemedText>
        {!!detail && <ThemedText type="small" themeColor="textSecondary">{detail}</ThemedText>}
      </View>
      {children}
      {opensPage && <Icon name="chevron" size={20} color={theme.iconMuted} />}
    </>
  );

  return (
    <View>
      {divider && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          disabled={disabled}
          onPress={onPress}
          style={({ pressed }) => [styles.row, pressed && styles.pressed, disabled && styles.disabled]}>
          {content}
        </Pressable>
      ) : (
        <View style={styles.row}>{content}</View>
      )}
    </View>
  );
}

const settingsIconSize = iconTokens.navigationSize;
const labelInset = settingsIconSize + Spacing.three;
const styles = StyleSheet.create({
  note: { marginStart: labelInset, marginTop: Spacing.two },
  row: { minHeight: 64, borderRadius: 16, paddingHorizontal: 12, paddingVertical: Spacing.two, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  rowLabel: { flex: 1, gap: Spacing.one },
  divider: { height: 2, marginStart: labelInset, opacity: 0.65 },
  pressed: { backgroundColor: Colors.backgroundSelected },
  disabled: { opacity: 0.45 },
});
