import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const bodyTextStyle = { fontSize: 16, lineHeight: 24, fontWeight: 500 } as const;

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'pageTitle' | 'small' | 'smallBold' | 'button' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[styles.base, { color: theme[themeColor ?? (type === 'linkPrimary' ? 'accent' : 'text')] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: {
    fontFamily: Fonts.rounded,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
  },
  button: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
  },
  default: bodyTextStyle,
  pageTitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
