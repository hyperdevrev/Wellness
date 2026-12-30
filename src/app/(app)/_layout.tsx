import { Stack } from 'expo-router';
import { C } from '@/ui/theme';

export const unstable_settings = { initialRouteName: 'home' };

export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.grey } }} />;
}
