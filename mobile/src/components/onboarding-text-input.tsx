import type { ComponentProps } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme, useAppearanceScheme } from '@/hooks/use-theme';

export function OnboardingTextInput({ style, ...props }: ComponentProps<typeof TextInput>) {
  const keyboardAppearance = useAppearanceScheme();
  const theme = useTheme();

  return (
    <TextInput keyboardAppearance={keyboardAppearance}
      placeholderTextColor={theme.textSecondary}
      {...props}
      style={[styles.input, { color: theme.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    fontFamily: Fonts.rounded,
    minHeight: 46,
    paddingHorizontal: 0,
    paddingVertical: Spacing.two,
    fontSize: 18,
    lineHeight: 22,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
