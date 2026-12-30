import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/state/store';
import { C } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

function Pages() {
  const { s } = useStore();
  const [fonts, err] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });
  const ok = s.ready && (fonts || !!err);
  useEffect(() => { if (ok) SplashScreen.hideAsync(); }, [ok]);
  if (!ok) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Protected guard={!s.signedIn}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={s.signedIn}>
          <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
export default function Root() {
  return <SafeAreaProvider><StoreProvider><Pages /></StoreProvider></SafeAreaProvider>;
}
