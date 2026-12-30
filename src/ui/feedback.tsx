import { router } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { onTap, sendToPhone, type Nudge } from '@/services/notify';
import { useStore } from '@/state/store';
import { Icon, NATIVE, st, T } from './base';
import { C } from './theme';

interface Feedback { toast: (text: string) => void; nudge: (n: Nudge) => void; open: (n: Pick<Nudge, 'route' | 'role'>) => void }
const Ctx = createContext<Feedback>({ toast: () => {}, nudge: () => {}, open: () => {} });
export const useFeedback = () => useContext(Ctx);

const NOTE: Record<Nudge['route'], string> = { '/week': 'friday', '/request': 'request', '/leave-status': 'decision' };

/** Short messages at the bottom, and a banner at the top when the phone cannot show a notification. */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const safe = useSafeAreaInsets();
  const { set } = useStore();
  const [text, setText] = useState('');
  const [banner, setBanner] = useState<Nudge | null>(null);
  const [y] = useState(() => new Animated.Value(-160));

  const open = useCallback((n: Pick<Nudge, 'route' | 'role'>) => {
    setBanner(null);
    set((s) => ({ signedIn: true, role: n.role, read: { ...s.read, [NOTE[n.route]]: true } }));
    // Wait for the signed-in pages to mount when the app was signed out.
    setTimeout(() => { router.dismissTo('/home'); router.push(n.route); }, 60);
  }, [set]);

  useEffect(() => onTap(open), [open]);
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => setText(''), 2200);
    return () => clearTimeout(t);
  }, [text]);
  useEffect(() => {
    if (!banner) return;
    y.setValue(-160);
    Animated.spring(y, { toValue: 0, friction: 9, useNativeDriver: NATIVE }).start();
    const t = setTimeout(() => setBanner(null), 7000);
    return () => clearTimeout(t);
  }, [banner, y]);

  const nudge = useCallback((n: Nudge) => { sendToPhone(n).then((shown) => { if (!shown) setBanner(n); }); }, []);
  const [value] = useState<Feedback>(() => ({ toast: setText, nudge, open }));

  return (
    <Ctx.Provider value={value}>
      {children}
      {!!text && (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={[fb.toast, { bottom: 160 + safe.bottom }]}>
          <T w={600} color={C.white}>{text}</T>
        </View>
      )}
      {banner && (
        <Animated.View style={[fb.banner, { top: safe.top + 8, transform: [{ translateY: y }] }]}>
          <Pressable accessibilityRole="button" onPress={() => open(banner)} style={[st.row, { padding: 13 }]}>
            <View style={[st.center, { width: 40, height: 40, borderRadius: 12, backgroundColor: C.navy }]}><Icon name="me" color={C.white} /></View>
            <View style={st.flex}>
              <T w={600} size={15}>{banner.title}</T>
              <T size={13} color={C.muted}>{banner.text}</T>
            </View>
          </Pressable>
        </Animated.View>
      )}
    </Ctx.Provider>
  );
}

const fb = StyleSheet.create({
  toast: { position: 'absolute', left: 24, right: 24, borderRadius: 14, backgroundColor: '#1B1D2E', paddingHorizontal: 16, paddingVertical: 14, boxShadow: '0px 18px 40px -20px rgba(17,19,28,0.8)' },
  banner: { position: 'absolute', left: 10, right: 10, borderRadius: 22, backgroundColor: '#FFFFFF', boxShadow: '0px 24px 50px -18px rgba(14,15,23,0.7)' },
});
