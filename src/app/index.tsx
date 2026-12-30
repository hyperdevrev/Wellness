import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMG } from '@/data/content';
import { Icon, NATIVE, st, T } from '@/ui/base';
import { C } from '@/ui/theme';

const ROWS = [[IMG.brezza, IMG.spresso, IMG.alto, IMG.dzire], [IMG.dzire, IMG.evitara, IMG.alto, IMG.brezza], [IMG.alto, IMG.brezza, IMG.spresso, IMG.dzire]];

/** Opening page: cars in three tilted rows, then "Get started". */
export default function Start() {
  const safe = useSafeAreaInsets();
  const [move] = useState(() => new Animated.Value(0));
  const [show] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(show, { toValue: 1, duration: 700, delay: 250, useNativeDriver: NATIVE }).start();
    const a = Animated.loop(Animated.sequence([
      Animated.timing(move, { toValue: 1, duration: 9000, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      Animated.timing(move, { toValue: 0, duration: 9000, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
    ]));
    a.start();
    return () => a.stop();
  }, [move, show]);
  return (
    <View style={{ flex: 1, backgroundColor: C.navy, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: safe.top + 40, left: -120, right: -120, gap: 16, transform: [{ rotate: '-9deg' }] }}>
        {ROWS.map((r, i) => (
          <Animated.View key={i} style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, transform: [{ translateX: move.interpolate({ inputRange: [0, 1], outputRange: i % 2 ? [30, -30] : [-30, 30] }) }] }}>
            {r.map((img, j) => {
              const main = i === 1 && j === 1;
              return <Image key={j} source={img} resizeMode={main ? 'contain' : 'cover'} style={{ width: main ? 184 : 152, height: main ? 134 : 116, borderRadius: 18, backgroundColor: C.white, opacity: main ? 1 : 0.82, alignSelf: 'center' }} />;
            })}
          </Animated.View>
        ))}
      </View>
      <LinearGradient pointerEvents="none" colors={['rgba(17,19,28,0.85)', 'rgba(18,21,33,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 220 }} />
      <LinearGradient pointerEvents="none" colors={['rgba(17,19,28,0)', 'rgba(14,15,23,0.92)', C.navy, C.ink]} locations={[0, 0.35, 0.6, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%' }} />
      <Animated.View style={{ position: 'absolute', left: 24, right: 24, bottom: safe.bottom + 28, gap: 8, opacity: show, transform: [{ translateY: show.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
        <T w={700} size={12} color={C.amber}>MADE FOR THE EVERYDAY</T>
        <T accessibilityRole="header" w={700} size={26} color={C.white}>Meet the new HR Assist</T>
        <T size={15} color="rgba(255,255,255,0.78)">Leave, attendance, gatepasses and more, all in one simple app</T>
        <Pressable accessibilityRole="button" onPress={() => router.push('/sign-in')} style={({ pressed }) => [st.center, sx.glass, pressed && { opacity: 0.8 }]}>
          <T w={600} size={16} color={C.white}>Get started</T>
          <Icon name="arrow" size={18} color={C.white} />
        </Pressable>
      </Animated.View>
    </View>
  );
}
const sx = StyleSheet.create({
  glass: { flexDirection: 'row', gap: 10, height: 54, borderRadius: 16, marginTop: 56, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.36)' },
});
