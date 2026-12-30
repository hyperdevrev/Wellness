import { Stack } from 'expo-router';
import { C } from '@/ui/theme';

export const unstable_settings = { initialRouteName: 'home' };
const TAB = { animation: 'none' as const };

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="home" options={TAB} />
      <Stack.Screen name="reports" options={TAB} />
      <Stack.Screen name="history" options={TAB} />
      <Stack.Screen name="consult" options={TAB} />
      <Stack.Screen name="connect" options={TAB} />
    </Stack>
  );
}
