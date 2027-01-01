import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';

import { JournalTextInput } from '@/components/journal-text-input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function OnboardingTextInput({ style, ...props }: ComponentProps<typeof JournalTextInput>) {
  const theme = useTheme();

  return (
    <JournalTextInput
      placeholderTextColor="#8B8B8B"
      {...props}
      style={[styles.input, { color: theme.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 46,
    paddingHorizontal: 0,
    paddingVertical: Spacing.two,
    fontSize: 18,
    lineHeight: 22,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
