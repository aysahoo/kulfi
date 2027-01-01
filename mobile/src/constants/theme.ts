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

const raspberry = '#FF477E';

export const Colors = {
  primary: raspberry,
  primaryTint: '#FFF0F5',
  secondary: '#965CFF',
  text: '#233546',
  background: '#FFFFFF',
  backgroundElement: '#F2F7FB',
  backgroundSelected: '#DDF4FF',
  textSecondary: '#53697A',
  iconMuted: '#73899A',
  border: '#DCE6EC',
  line: '#CFDBE4',
  scrim: '#13232E88',
  selectionEdge: '#9EDFFF',
  successBorder: '#B1E0C9',
  errorBorder: '#DA6674',
  goldTint: '#FFF0BF',
  goldTile: '#FFE17A',
  successTile: '#A5EA78',
  onGoldTint: '#754200',
  neutralEdge: '#B9CBD6',
  accent: '#0877AB',
  sky: '#1CB0F6',
  blueEdge: '#1394CF',
  button: '#D51F60',
  buttonEdge: '#AC164B',
  onButton: '#FFFFFF',
  secondaryButtonEdge: '#F5BDD1',
  onSecondaryButton: '#A91B51',
  success: '#286613',
  successEdge: '#58CC02',
  successTint: '#E1F8D3',
  error: '#A6253A',
  errorTint: '#FFE6E9',
  heart: raspberry,
  gold: '#FFC800',
  orange: '#FF9600',
} as const;

export const SheetColors = {
  background: '#13232E',
  backgroundElement: '#203541',
  backgroundSelected: '#164960',
  text: '#F3F9FF',
  textSecondary: '#B6CBD8',
  accent: '#71D5FF',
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
