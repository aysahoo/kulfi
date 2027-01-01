import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icons';
import { SettingsSheetPresentation } from '@/components/settings-sheet-presentation';
import { ThemedText } from '@/components/themed-text';
import { SheetColors, Spacing } from '@/constants/theme';

export const sheetCardMaxWidth = 264;
export const sheetActionIconSize = 60;

type SheetHeaderProps = {
  title: string;
  closeLabel: string;
  onClose: () => void;
};

export function SettingsSheetHeader({ title, closeLabel, onClose }: SheetHeaderProps) {
  return (
    <View style={styles.header}>
      <ThemedText accessibilityRole="header" style={styles.title}>{title}</ThemedText>
      <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={styles.close}>
        <Icon
          name="close"
          strokeWidth={2.3}
          size={20}
          color={SheetColors.text}
        />
      </Pressable>
    </View>
  );
}

export function SettingsSheet({ children, title, onClose }: Omit<SheetHeaderProps, 'closeLabel'> & { children: ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  const cardWidth = Math.min(sheetCardMaxWidth, width - Spacing.four * 2);
  const actionLabelHeight = Math.ceil(20 * fontScale);
  // Match the invite card and its action row while allowing longer content to grow.
  const minBodyHeight = cardWidth + Spacing.four + sheetActionIconSize + Spacing.two + actionLabelHeight;

  return (
    <SettingsSheetPresentation onDismiss={onClose}>
      {(dismiss) => (
        <View onAccessibilityEscape={dismiss} style={styles.content}>
          <View style={styles.header}>
            <ThemedText accessibilityRole="header" style={styles.title}>{title}</ThemedText>
          </View>
          <View style={[styles.body, { minHeight: minBodyHeight }]}>{children}</View>
        </View>
      )}
    </SettingsSheetPresentation>
  );
}

const styles = StyleSheet.create({
  // UIKit adds its bottom safe area outside the measured content height.
  content: { width: '100%', padding: Spacing.four, gap: Spacing.four },
  body: { gap: Spacing.four },
  header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  title: { flexShrink: 1, color: SheetColors.text, fontSize: 25, lineHeight: 32, fontWeight: 900 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
