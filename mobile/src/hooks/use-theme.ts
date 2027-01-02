import { createContext, useContext } from 'react';

import { Colors, DarkColors, playerStyles, type Palette } from '@/constants/palette';

export type AppearancePreference = 'system' | 'light' | 'dark';
export const AppearanceContext = createContext<{
  preference: AppearancePreference;
  select: (value: AppearancePreference) => void;
  dark: boolean;
}>({ preference: 'system', select: () => {}, dark: false });

export function useAppearanceScheme() {
  return useContext(AppearanceContext).dark ? 'dark' : 'light';
}

export function useTheme(): Palette {
  return useContext(AppearanceContext).dark ? DarkColors : Colors;
}

// Build both variants once, including StyleSheet objects shared by board cells.
export function themed<T>(build: (colors: Palette) => T) {
  const light = build(Colors);
  const dark = build(DarkColors);
  return function useVariant() {
    return useContext(AppearanceContext).dark ? dark : light;
  };
}

export const usePlayers = themed(playerStyles);
