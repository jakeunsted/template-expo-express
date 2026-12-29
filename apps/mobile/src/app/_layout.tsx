import '../../global.css';
import { DarkTheme, DefaultTheme, Link, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cssInterop } from 'nativewind';
import { useEffect } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { RequestError, restoreSession } from '@/lib/session';
import { useSession } from '@/lib/useSession';
import colors from '../../theme';

// NativeWind only styles React Native's own components until told about others.
cssInterop(Link, { className: 'style' });

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying helps with a bad connection, not with a request the API turned down.
      retry: (count, error) => count < 2 && !(error instanceof RequestError && error.status >= 400 && error.status < 500),
    },
  },
});

export default function RootLayout() {
  const { user, loading } = useSession();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const { background, card, border, text, primary } = colors[scheme];

  useEffect(() => {
    void restoreSession();
    // Refetch stale data when someone comes back to the app.
    const subscription = AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  // Never show one person's cached data to the next.
  useEffect(() => {
    if (!user) queryClient.clear();
  }, [user]);

  if (loading) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={{ ...base, colors: { ...base.colors, background, card, border, text, primary } }}>
        <Stack screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: background } }}>
          <Stack.Protected guard={!!user}>
            <Stack.Screen name="index" options={{ title: 'Notes' }} />
            <Stack.Screen name="note/[id]" options={{ title: 'Note' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          </Stack.Protected>
          <Stack.Protected guard={!user}>
            <Stack.Screen name="login" options={{ title: '' }} />
            <Stack.Screen name="register" options={{ title: '' }} />
          </Stack.Protected>
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
