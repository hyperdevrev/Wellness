import { Roboto_300Light } from '@expo-google-fonts/roboto/300Light';
import { Roboto_400Regular } from '@expo-google-fonts/roboto/400Regular';
import { Roboto_500Medium } from '@expo-google-fonts/roboto/500Medium';
import { Roboto_600SemiBold } from '@expo-google-fonts/roboto/600SemiBold';
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/state/store';
import { FeedbackProvider } from '@/ui/feedback';
import { C } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

function Pages() {
  const { s, ready } = useStore();
  const [fonts, error] = useFonts({ Roboto_300Light, Roboto_400Regular, Roboto_500Medium, Roboto_600SemiBold, Roboto_700Bold });
  const ok = ready && (fonts || !!error);
  useEffect(() => {
    if (ok) SplashScreen.hideAsync();
  }, [ok]);
  if (!ok) return null;
  return (
    <FeedbackProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.grey } }}>
        <Stack.Protected guard={!s.signedIn}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={s.signedIn}>
          <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
    </FeedbackProvider>
  );
}

export default function Root() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Pages />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
