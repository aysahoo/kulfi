import type { ComponentProps } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { Fonts } from '@/constants/theme';

export function JournalTextInput({ style, ...props }: ComponentProps<typeof TextInput>) {
  return <TextInput {...props} style={[styles.input, style]} />;
}

const styles = StyleSheet.create({
  input: { fontFamily: Fonts.rounded },
});
