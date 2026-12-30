import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, BottomBar, Icon, st, T } from '@/ui/base';
import { BAR_SPACE, C } from '@/ui/theme';

export function HomeFrame({ name, manager, header, children, focus }: { focus?: string; name: string; manager?: boolean; header: ReactNode; children: ReactNode }) {
  const safe = useSafeAreaInsets();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  // Back to the top when the main card changes, so the next step is in view.
  useEffect(() => { ref.current?.scrollTo({ y: 0, animated: false }); }, [focus]);
  return (
    <View style={{ flex: 1, backgroundColor: C.navy }}>
      <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0)']} start={{ x: 0.9, y: 0 }} end={{ x: 0.5, y: 0.25 }} style={StyleSheet.absoluteFill} />
      <View style={{ paddingTop: safe.top + 14, paddingHorizontal: 16, paddingBottom: 18, gap: 12 }}>
        <View style={[st.row, { gap: 8 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="All services" onPress={() => router.push('/services')} style={[st.center, { width: 44, height: 44, marginLeft: -8 }]}><Icon name="menu" color={C.white} /></Pressable>
          <View style={st.flex}>
            <View style={[st.row, { gap: 8 }]}>
              <T w={500} size={13} color={C.onNavy}>Good morning,</T>
              {manager && <View style={sx.role}><T w={700} size={10.5} color={C.white}>MANAGER</T></View>}
            </View>
            <T w={700} size={18} color={C.white}>{name}</T>
          </View>
          <Bell />
        </View>
        {header}
      </View>
      <ScrollView ref={ref} style={sx.sheet} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: BAR_SPACE + safe.bottom }}>{children}</ScrollView>
      <BottomBar />
    </View>
  );
}
const sx = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: C.grey, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  role: { paddingHorizontal: 7, height: 18, borderRadius: 9, justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
});
