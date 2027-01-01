import type { ComponentProps } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function OnboardingTextInput({ style, ...props }: ComponentProps<typeof TextInput>) {
  const theme = useTheme();

  return (
    <TextInput
      placeholderTextColor="#8B8B8B"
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
