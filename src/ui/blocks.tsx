import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, SvgXml } from 'react-native-svg';
import { dayOfMonth, iso, isOff, MONTHS } from '@/data/dates';
import type { Service } from '@/data/modules';
import { ART, type ArtName } from './art';
import { Art, Btn, Chip, Icon, NATIVE, st, T, tap } from './base';
import { C, SHADOW } from './theme';

/** Press Shop scene. The press moves when `run` is true. */
export function PressScene({ height, run = true }: { height: number; run?: boolean }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!run) return;
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: NATIVE }));
    a.start();
    return () => a.stop();
  }, [run, v]);
  const layer = (name: ArtName, style?: object) => (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <SvgXml xml={ART[name]} width="100%" height="100%" />
    </Animated.View>
  );
  const drop = height * 0.2;
  return (
    <View style={{ height, overflow: 'hidden', backgroundColor: C.navyDeep }} accessible={false}>
      {layer('pressBase')}
      {layer('pressFlat', { opacity: v.interpolate({ inputRange: [0, 0.47, 0.5, 1], outputRange: [1, 1, 0, 0] }) })}
      {layer('pressPan', { opacity: v.interpolate({ inputRange: [0, 0.47, 0.5, 1], outputRange: [0, 0, 1, 1] }) })}
      {layer('pressRam', { transform: [{ translateY: v.interpolate({ inputRange: [0, 0.3, 0.46, 0.56, 0.8, 1], outputRange: [0, 0, drop, drop, 0, 0] }) }] })}
    </View>
  );
}

export function Hero({ art, eyebrow, title, text, cta, onPress, children }: { art?: ArtName | 'press'; eyebrow?: string; title?: string; text?: string; cta?: string; onPress?: () => void; children?: ReactNode }) {
  const body = (
    <>
      {art === 'press' ? <PressScene height={164} /> : art ? <Art name={art} height={164} /> : null}
      <View style={{ padding: 18, paddingTop: art ? 14 : 18 }}>
        {!!eyebrow && <T w={700} size={12.5} color={C.amber}>{eyebrow}</T>}
        {!!title && <T w={700} size={22} color={C.white} style={{ marginTop: 3 }}>{title}</T>}
        {!!text && <T size={14} color={C.onNavy} style={{ marginTop: 5 }}>{text}</T>}
        {children}
        {!!cta && <Btn title={cta} arrow onPress={onPress} style={{ marginTop: 14, minHeight: 48 }} />}
      </View>
    </>
  );
  return <View style={bl.hero}>{body}</View>;
}

export function MediaCard({ art, photo, title, text, play, width = 196, onPress }: { art?: ArtName; photo?: ImageSourcePropType; title: string; text: string; play?: boolean; width?: number; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${text}`} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [bl.media, { width }, pressed && { opacity: 0.85 }]}>
      {photo ? <Image source={photo} style={StyleSheet.absoluteFill as object} resizeMode="cover" /> : art && <View style={StyleSheet.absoluteFill}><SvgXml xml={ART[art]} width="100%" height="100%" /></View>}
      <LinearGradient colors={['rgba(14,15,23,0)', 'rgba(14,15,23,0.88)']} locations={[0.28, 1]} style={StyleSheet.absoluteFill} />
      {play && <View style={[st.center, bl.play]}><Icon name="play" size={15} color={C.navy} /></View>}
      <View style={{ position: 'absolute', left: 14, right: 12, bottom: 11 }}>
        <T w={700} size={14.5} color={C.white}>{title}</T>
        <T size={12} color={C.onNavy}>{text}</T>
      </View>
    </Pressable>
  );
}
export function Carousel({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 12 }}>
      {children}
    </ScrollView>
  );
}

export function Tiles({ items, onSoon }: { items: Service[]; onSoon?: (s: Service) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, rowGap: 10 }}>
      {items.map((m) => (
        <View key={m.id} style={{ width: '33.333%', paddingHorizontal: 5 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={m.route ? m.label : `${m.label}, coming next`} onPress={() => { tap(); if (m.route) router.push(m.route); else onSoon?.(m); }} style={({ pressed }) => [st.center, bl.tile, !m.route && { backgroundColor: 'rgba(254,254,254,0.55)' }, pressed && { opacity: 0.75 }]}>
            <View style={{ opacity: m.route ? 1 : 0.55 }}><Chip icon={m.icon} size={38} /></View>
            <T w={600} size={12} center numberOfLines={2} color={m.route ? C.ink : C.muted}>{m.label}</T>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const ACircle = Animated.createAnimatedComponent(Circle);
/** Progress ring with one or more parts. Values are fractions of the full circle. */
export function Ring({ size, stroke, parts, children, track = 'rgba(255,255,255,0.16)' }: { size: number; stroke: number; parts: { value: number; color: string }[]; children?: ReactNode; track?: string }) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const [v] = useState(() => new Animated.Value(0));
  const sum = parts.map((p) => p.value).join();
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [sum, v]);
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((a, p) => a + p.value, 0));
  return (
    <View style={[st.center, { width: size, height: size }]}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {parts.map((p, i) => {
          if (p.value <= 0) return null;
          const at = starts[i];
          const on = Math.max(0.1, p.value * len - (parts.length > 1 ? 2 : 0));
          return <ACircle key={i} cx={size / 2} cy={size / 2} r={r} stroke={p.color} strokeWidth={stroke} strokeLinecap={parts.length > 1 ? 'butt' : 'round'} fill="none" strokeDasharray={[on, len]} strokeDashoffset={v.interpolate({ inputRange: [0, 1], outputRange: [on - at * len, -at * len] })} />;
        })}
      </Svg>
      {children}
    </View>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const safe = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,15,23,0.55)' }]} />
        <View accessibilityViewIsModal style={[bl.sheet, { paddingBottom: 20 + safe.bottom }]}>
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(17,19,28,0.2)', alignSelf: 'center' }} />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const BITS = Array.from({ length: 24 }, (_, i) => ({ left: `${(i * 37) % 100}%` as const, color: i % 3 ? C.amber : C.white, at: (i * 0.137) % 1, turn: i % 2 ? '540deg' : '-420deg' }));
/** Full-screen result page, for example "Offer signed". */
export function Result({ open, title, text, good = true, children }: { open: boolean; title: string; text: string; good?: boolean; children: ReactNode }) {
  const [pop] = useState(() => new Animated.Value(0));
  const [fall] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!open) return;
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 70, useNativeDriver: NATIVE }).start();
    const a = Animated.loop(Animated.timing(fall, { toValue: 1, duration: 3800, easing: Easing.linear, useNativeDriver: NATIVE }));
    if (good) a.start();
    return () => a.stop();
  }, [open, good, pop, fall]);
  return (
    <Modal visible={open} animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <View style={[st.center, { flex: 1, backgroundColor: C.navy, padding: 28, overflow: 'hidden' }]}>
        {good && BITS.map((b, i) => {
          const y = Animated.modulo(Animated.add(fall, b.at), 1);
          return <Animated.View key={i} style={{ position: 'absolute', top: -20, left: b.left, width: 8, height: 14, borderRadius: 2, backgroundColor: b.color, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 960] }) }, { rotate: y.interpolate({ inputRange: [0, 1], outputRange: ['0deg', b.turn] }) }] }} />;
        })}
        <View style={[st.center, { width: 118, height: 118, borderRadius: 59, backgroundColor: 'rgba(255,107,61,0.2)' }]}>
          <Animated.View style={[st.center, { width: 92, height: 92, borderRadius: 46, backgroundColor: C.amber, transform: [{ scale: pop }] }]}>
            <Icon name={good ? 'ok' : 'x'} size={46} width={3} />
          </Animated.View>
        </View>
        <T accessibilityRole="header" w={700} size={28} color={C.white} center style={{ marginTop: 22 }}>{title}</T>
        <T size={15.5} color={C.onNavy} center style={{ marginTop: 10, maxWidth: 310 }}>{text}</T>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 28 }}>{children}</View>
      </View>
    </Modal>
  );
}

/** Month calendar for picking a start and an end date. Weekends, holidays and past dates are off. */
export function Calendar({ from, to, min, onChange }: { from: string; to: string; min: string; onChange: (from: string, to: string) => void }) {
  const [ym, setYm] = useState(() => from.split('-').slice(0, 2).map(Number));
  const [y, m] = [ym[0], ym[1] - 1];
  const blanks = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = new Date(y, m + 1, 0).getDate();
  const move = (n: number) => { const d = new Date(y, m + n, 1); setYm([d.getFullYear(), d.getMonth() + 1]); };
  const pick = (d: string) => { tap(); if (from === to && d > from) onChange(from, d); else onChange(d, d); };
  const atMin = iso(y, m, 1) <= min;
  return (
    <View>
      <View style={[st.row, { justifyContent: 'space-between', marginBottom: 6 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={atMin} onPress={() => move(-1)} style={[st.center, { width: 40, height: 40, opacity: atMin ? 0.25 : 1 }]}><Icon name="back" size={20} color={C.navy} /></Pressable>
        <T w={600} size={15.5}>{MONTHS[m]} {y}</T>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => move(1)} style={[st.center, { width: 40, height: 40 }]}><Icon name="next" size={20} color={C.navy} /></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <View key={i} style={bl.day}><T size={12.5} color={C.muted}>{d}</T></View>)}
        {Array.from({ length: blanks }, (_, i) => <View key={`b${i}`} style={bl.day} />)}
        {Array.from({ length: total }, (_, i) => {
          const d = iso(y, m, i + 1);
          const off = d < min || isOff(d);
          const edge = d === from || d === to;
          return (
            <Pressable key={d} accessibilityRole="button" accessibilityLabel={`${dayOfMonth(d)} ${MONTHS[m]}`} accessibilityState={{ disabled: off, selected: edge }} disabled={off} onPress={() => pick(d)} style={[bl.day, d > from && d < to && { backgroundColor: 'rgba(18,21,33,0.1)' }]}>
              <View style={[st.center, { width: 38, height: 38, borderRadius: 13 }, edge && { backgroundColor: C.navy }]}>
                <T w={edge ? 700 : 500} color={edge ? C.white : off ? 'rgba(17,19,28,0.28)' : C.ink}>{i + 1}</T>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Moves a child left and right, used for the bus on its route. */
export function Drive({ children, width, style }: { children: ReactNode; width: number; style?: StyleProp<ViewStyle> }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 4200, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }),
      Animated.delay(700),
      Animated.timing(v, { toValue: 0, duration: 4200, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }),
    ]));
    a.start();
    return () => a.stop();
  }, [v]);
  return <Animated.View style={[style, { transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, width)] }) }] }]}>{children}</Animated.View>;
}

const bl = StyleSheet.create({
  hero: { borderRadius: 24, overflow: 'hidden', backgroundColor: C.navy, boxShadow: '0px 22px 40px -22px rgba(18,21,33,0.9)' },
  media: { height: 132, borderRadius: 20, overflow: 'hidden', backgroundColor: C.navy, boxShadow: SHADOW.card },
  play: { position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: C.white },
  tile: { minHeight: 94, borderRadius: 16, backgroundColor: C.white, gap: 8, paddingHorizontal: 4, paddingVertical: 10 },
  sheet: { backgroundColor: C.grey, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingHorizontal: 18, gap: 14 },
  day: { width: '14.28%', minHeight: 38, alignItems: 'center', justifyContent: 'center' },
});
