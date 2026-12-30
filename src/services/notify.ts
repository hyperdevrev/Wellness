/**
 * Phone notifications. These are local notifications, so the POC works without a push server.
 * For production, send the same title, text and data from your push service.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Role } from '@/data/types';

export interface Nudge { title: string; text: string; route: '/week' | '/request' | '/leave-status'; role: Role }

const native = Platform.OS !== 'web';

if (native) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
  });
}

export async function askPermission() {
  if (!native) return false;
  try {
    if (Platform.OS === 'android') {
      // eslint-disable-next-line import/namespace -- exported by expo-notifications, the rule cannot see it
      await Notifications.setNotificationChannelAsync('default', { name: 'EXONE1', importance: Notifications.AndroidImportance.HIGH });
    }
    const now = await Notifications.getPermissionsAsync();
    return now.granted || (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Returns true when the phone will show it. Otherwise the app shows its own banner. */
export async function sendToPhone(n: Nudge) {
  if (!native) return false;
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) return false;
    await Notifications.scheduleNotificationAsync({ content: { title: n.title, body: n.text, data: { route: n.route, role: n.role } }, trigger: Platform.OS === 'android' ? { channelId: 'default' } : null });
    return true;
  } catch {
    return false;
  }
}

export function onTap(open: (n: Pick<Nudge, 'route' | 'role'>) => void) {
  if (!native) return () => {};
  const handle = (r: Notifications.NotificationResponse | null) => {
    const d = r?.notification.request.content.data as Partial<Nudge> | undefined;
    if (d?.route && d.role) open({ route: d.route, role: d.role });
  };
  Notifications.getLastNotificationResponseAsync()
    .then((r) => {
      if (!r) return;
      handle(r);
      return Notifications.clearLastNotificationResponseAsync();
    })
    .catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
