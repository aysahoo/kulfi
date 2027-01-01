import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Platform, View } from 'react-native';

import { LaunchSplash } from '@/components/launch-splash';
import { stackBackAction } from '@/components/stack-header-actions';
import { ThemedText } from '@/components/themed-text';
import { transparentStackBars } from '@/constants/navigation';
import { Colors, SheetColors } from '@/constants/theme';
import { LibraryProvider } from '@/hooks/use-library';
import { supportsAppIconPlatform } from '@/lib/app-icons';

if (supportsAppIconPlatform) void SplashScreen.preventAutoHideAsync();
export const unstable_settings = { anchor: '(tabs)' };
const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: Colors.accent, background: Colors.background,
    card: Colors.background, text: Colors.text, border: Colors.border },
};
const sheet = {
  presentation: Platform.OS === 'ios' ? 'formSheet' : 'modal',
  headerShown: false, sheetGrabberVisible: true,
  contentStyle: { backgroundColor: SheetColors.background },
} as const;

export default function RootLayout() {
  const [client] = useState(() => new QueryClient());
  const [splash, setSplash] = useState(supportsAppIconPlatform);
  const [ready, setReady] = useState(false);
  const finish = useCallback(() => setSplash(false), []);
  return (
    <QueryClientProvider client={client}>
      <LibraryProvider>
        <ThemeProvider value={theme}>
          <StatusBar style={splash ? 'light' : 'dark'} />
          <View style={{ flex: 1 }} onLayout={() => setReady(true)} pointerEvents={splash ? 'none' : 'auto'}>
            <Stack screenOptions={{
              ...transparentStackBars, ...stackBackAction(), headerShadowVisible: false,
              headerTitle: ({ children }) => <ThemedText type="pageTitle">{children}</ThemedText>,
            }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="profile" options={{ title: 'Profile' }} />
              <Stack.Screen name="play/crossword" options={{ headerShown: false }} />
              <Stack.Screen name="play/[id]" options={{ title: 'Play' }} />
              <Stack.Screen name="new-question" options={{ ...sheet, sheetAllowedDetents: [0.5, 1] }} />
              <Stack.Screen name="icon-gallery" options={{ ...sheet, sheetAllowedDetents: [0.9] }} />
              <Stack.Screen name="splash-lab" options={{ title: 'Splash Lab', headerTransparent: false }} />
              <Stack.Screen name="app-icon" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none' }} />
            </Stack>
          </View>
          {splash && <LaunchSplash ready={ready} onFinish={finish} />}
        </ThemeProvider>
      </LibraryProvider>
    </QueryClientProvider>
  );
}
