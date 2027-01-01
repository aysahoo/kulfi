import { Platform } from 'react-native';

export const transparentStackBars = Platform.OS === 'ios' ? {
  headerTransparent: true,
  headerShadowVisible: false,
  scrollEdgeEffects: { top: 'hidden', bottom: 'hidden' },
} as const : {};
