import '@/global.css';

import { Platform } from 'react-native';

export const Subora = {
  night: '#090909',
  mist: '#D1D1D1',
  snow: '#FAFAFA',
  signal: '#00A0FE',
  signalLift: '#6BC8FF',
  signalDeep: '#0088E0',
  blueSoft: '#3DB4FF',
  blueDark: '#0080D1',
} as const;

export const Colors = {
  text: Subora.night,
  background: Subora.snow,
  backgroundElement: '#F0F0F3',
  backgroundSelected: '#E0E1E6',
  textSecondary: '#60646C',
  iconMuted: '#969AA1',
  border: Subora.mist,
  accent: Subora.signal,
  button: Subora.night,
  onButton: '#FFFFFF',
} as const;

export const SheetColors = {
  background: Subora.night,
  backgroundElement: '#1F1F1F',
  backgroundSelected: '#1F1F1F',
  text: Subora.snow,
  textSecondary: Subora.mist,
} as const;

export type ThemeColor = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
