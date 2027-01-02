import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Platform, useColorScheme, View } from 'react-native';

import { LaunchSplash, LaunchVisible } from '@/components/launch-splash';
import { stackBackAction } from '@/components/stack-header-actions';
import { FontReady, ThemedText } from '@/components/themed-text';
import { transparentStackBars } from '@/constants/navigation';
import { Colors, DarkColors, SheetColors } from '@/constants/theme';
import { AppearanceContext, type AppearancePreference } from '@/hooks/use-theme';
import { gameStorage } from '@/lib/game-storage';
import { supportsAppIconPlatform } from '@/lib/app-icons';

if (supportsAppIconPlatform) void SplashScreen.preventAutoHideAsync();
export const unstable_settings = { anchor: '(tabs)' };
const appearance = gameStorage<AppearancePreference>('kulfi-appearance-v1');

function loadAppearance(): AppearancePreference {
  const saved = appearance.load();
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

const sheet = {
  presentation: Platform.OS === 'ios' ? 'formSheet' : 'modal',
  headerShown: false, sheetGrabberVisible: true,
  contentStyle: { backgroundColor: SheetColors.background },
} as const;

export default function RootLayout() {
  const [preference, setPreference] = useState(loadAppearance);
  const select = useCallback((value: AppearancePreference) => {
    appearance.save(value);
    setPreference(value);
  }, []);
  const system = useColorScheme();
  const dark = (preference === 'system' ? system : preference) === 'dark';
  const colors = dark ? DarkColors : Colors;
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, primary: colors.accent, background: colors.background,
      card: colors.background, text: colors.text, border: colors.border },
  };
  useEffect(() => {
    if (Platform.OS === 'web') {
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      document.documentElement.style.backgroundColor = colors.background;
    }
  }, [dark, colors]);

  const [loaded] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const [client] = useState(() => new QueryClient());
  const [splash, setSplash] = useState(supportsAppIconPlatform);
  const [ready, setReady] = useState(false);
  const finish = useCallback(() => setSplash(false), []);
  return (
    <AppearanceContext value={{ preference, select, dark }}>
      <QueryClientProvider client={client}>
        <FontReady value={loaded}>
          <LaunchVisible value={splash}>
            <ThemeProvider value={theme}>
              <StatusBar style={splash || dark ? 'light' : 'dark'} />
              <View style={{ flex: 1 }} onLayout={() => setReady(true)} pointerEvents={splash ? 'none' : 'auto'}>
                <Stack screenOptions={{
                  ...transparentStackBars, ...stackBackAction(colors.text), headerShadowVisible: false,
                  headerTitle: ({ children }) => <ThemedText type="pageTitle">{children}</ThemedText>,
                }}>
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen name="couple" options={{ headerShown: false }} />
                  <Stack.Screen name="play/four" options={{ headerShown: false }} />
                  <Stack.Screen name="play/boxes" options={{ headerShown: false }} />
                  <Stack.Screen name="play/relay" options={{ headerShown: false }} />
                  <Stack.Screen name="play/crossword" options={{ headerShown: false }} />
                  <Stack.Screen name="icon-gallery" options={{ ...sheet, sheetAllowedDetents: [0.9] }} />
                  <Stack.Screen name="splash-lab" options={{ title: 'Splash Lab', headerTitleAlign: 'center', headerTransparent: false }} />
                  <Stack.Screen name="app-icon" options={{ headerShown: false, presentation: 'transparentModal', animation: 'none' }} />
                </Stack>
              </View>
              {splash && <LaunchSplash ready={ready} onFinish={finish} />}
            </ThemeProvider>
          </LaunchVisible>
        </FontReady>
      </QueryClientProvider>
    </AppearanceContext>
  );
}
