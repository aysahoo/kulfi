import { createContext, useContext } from 'react';
import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const FontReady = createContext(false);

export function useRoundedFont(weight: number) {
  const ready = useContext(FontReady);
  if (!ready) return { fontFamily: Fonts.rounded };
  const fontFamily = weight >= 900 ? 'Nunito_900Black' : weight >= 700 ? 'Nunito_800ExtraBold' : 'Nunito_600SemiBold';
  // Each bundled face is its own family on Android.
  return { fontFamily, fontWeight: 'normal' as const };
}

export const bodyTextStyle = { fontSize: 17, lineHeight: 24, fontWeight: 500 } as const;

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'pageTitle' | 'small' | 'smallBold' | 'button' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  const resolved: TextStyle = StyleSheet.flatten([styles[type], style]) ?? {};
  const face = useRoundedFont(Number(resolved.fontWeight ?? 500));
  const color = theme[themeColor ?? (type === 'linkPrimary' ? 'accent' : 'text')];
  return <Text style={[{ color }, resolved, !resolved.fontFamily && face]} {...rest} />;
}

const styles = StyleSheet.create({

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
    fontSize: 21,
    lineHeight: 27,
    fontWeight: 900,
  },
  title: {
    fontSize: 48,
    fontWeight: 900,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 32,
    lineHeight: 44,
    fontWeight: 900,
  },
  link: {
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    fontWeight: 800,
    lineHeight: 30,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
