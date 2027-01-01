import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { IconButton } from '@/components/icons/icon-button';
import { ThemedText } from '@/components/themed-text';
import { SheetColors, Spacing, Subora } from '@/constants/theme';

export const editorSheetTextStyle = { fontSize: 17, lineHeight: 22, fontWeight: '600' } as const;

export function EditorSheet({ title, onSave, saveLabel = 'Save', busy = false, onClose, compact = false, children }: {
  title: string; onSave?: () => void; saveLabel?: string; busy?: boolean; onClose: () => void;
  compact?: boolean; children: ReactNode;
}) {
  return (
    <SafeAreaView edges={Platform.OS === 'ios' ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}
      style={styles.sheet}>
      <StatusBar style="light" />
      <Stack.Screen options={{ gestureEnabled: !busy }} />
      <View style={[styles.header, compact && styles.compactHeader]}>
        <View style={[styles.headerSide, compact && styles.compactHeaderSide]}>
          {compact ? (
            <IconButton name="close" color={SheetColors.textSecondary} label="Close editor"
              disabled={busy} onPress={onClose} />
          ) : (
            <Pressable accessibilityRole="button" disabled={busy} onPress={onClose}
              style={[styles.cancel, busy && styles.disabled]}>
              <ThemedText type="smallBold" style={styles.cancelText}>Cancel</ThemedText>
            </Pressable>
          )}
        </View>
        <ThemedText type="button" accessibilityRole="header" style={[styles.title, compact && editorSheetTextStyle]}>
          {title}
        </ThemedText>
        <View style={[styles.headerSide, styles.headerEnd, compact && styles.compactHeaderSide]}>
          {busy ? (
            <View style={styles.saving}>
              <ActivityIndicator color={SheetColors.text} accessibilityLabel="Saving" />
            </View>
          ) : compact ? (
            <IconButton name="check" size={19} label={saveLabel} color={SheetColors.background}
              backgroundColor={SheetColors.text} disabled={!onSave} onPress={() => onSave?.()} />
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={saveLabel} accessibilityState={{ disabled: !onSave }}
              disabled={!onSave} onPress={onSave} style={[styles.check, !onSave && styles.disabled]}>
              <Icon name="check"
                size={19} color={SheetColors.background} />
            </Pressable>
          )}
        </View>
      </View>
      <ScrollView style={styles.scroll} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, compact && styles.compactContent]}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: SheetColors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.three,
    paddingTop: Spacing.four, paddingBottom: Spacing.two, gap: Spacing.two },
  compactHeader: { paddingHorizontal: Spacing.four, paddingTop: Spacing.four, paddingBottom: Spacing.two },
  compactHeaderSide: { width: 44 },
  headerSide: { width: 68, minHeight: 44, justifyContent: 'center', alignItems: 'flex-start' },
  headerEnd: { alignItems: 'flex-end' },
  title: { textAlign: 'center', flex: 1, color: SheetColors.text },
  saving: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  check: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: SheetColors.text },
  scroll: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.three },
  compactContent: { paddingHorizontal: Spacing.four, paddingTop: 0, paddingBottom: Spacing.two, gap: Spacing.two },
  cancel: { minHeight: 44, justifyContent: 'center' },
  cancelText: { color: Subora.signalLift },
  disabled: { opacity: 0.4 },
});

export const editorSheetFormStyles = StyleSheet.create({
  form: { paddingTop: Spacing.two, gap: Spacing.three },
  field: { gap: Spacing.one },
  label: { paddingHorizontal: Spacing.three, color: SheetColors.textSecondary },
  input: {
    ...editorSheetTextStyle,
    lineHeight: Platform.OS === 'ios' ? undefined : editorSheetTextStyle.lineHeight,
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
    color: SheetColors.text,
    backgroundColor: SheetColors.backgroundElement,
    borderRadius: 12,
  },
});
