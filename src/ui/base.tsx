import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Flag, Param } from '@/api/types';
import { ICONS, type IconName } from './icons';
import { BAR, C, FLAG, FONT, SHADOW } from './theme';

export const NATIVE = Platform.OS !== 'web';

type TP = TextProps & { size?: number; w?: keyof typeof FONT; color?: string; center?: boolean; style?: StyleProp<TextStyle> };
export function T({ size = 15, w = 400, color = C.ink, center, style, ...p }: TP) {
  return <Text maxFontSizeMultiplier={1.3} {...p} style={[{ fontFamily: FONT[w], fontSize: size, lineHeight: Math.round(size * (size > 22 ? 1.15 : 1.4)), color }, center && { textAlign: 'center' }, style]} />;
}
export function Icon({ name, size = 22, color = C.ink, width = 2 }: { name: IconName; size?: number; color?: string; width?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d={ICONS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  if (!onPress) return <View style={[st.card, style]}>{children}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [st.card, style, pressed && { opacity: 0.8 }]}>{children}</Pressable>;
}
export function Btn({ title, onPress, kind = 'teal', icon, disabled, style }: { title: string; onPress?: () => void; kind?: 'teal' | 'navy' | 'line' | 'ghost'; icon?: IconName; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const bg = { teal: C.teal, navy: C.navy, line: C.white, ghost: 'transparent' }[kind];
  const ink = kind === 'line' ? C.navy : C.white;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [st.btn, { backgroundColor: bg }, kind === 'line' && { borderWidth: 1.5, borderColor: C.line, boxShadow: undefined }, kind === 'ghost' && { borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', boxShadow: undefined }, disabled && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.98 }] }, style]}>
      {icon && <Icon name={icon} size={19} color={ink} />}
      <T w={700} size={15.5} color={ink}>{title}</T>
    </Pressable>
  );
}
export function Pill({ flag, small }: { flag: Flag; small?: boolean }) {
  const f = FLAG[flag];
  return (
    <View style={[st.pill, { backgroundColor: f.bg }, small && { height: 22, paddingHorizontal: 8 }]}>
      {flag === 'critical' && <Icon name="alert" size={12} width={2.6} color={f.fg} />}
      <T w={700} size={small ? 11.5 : 12.5} color={f.fg}>{f.label}</T>
    </View>
  );
}
export function Chip({ text, icon, tone = 'light' }: { text: string; icon?: IconName; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <View style={[st.chip, dark ? { backgroundColor: 'rgba(255,255,255,0.13)', borderColor: 'rgba(255,255,255,0.22)' } : { backgroundColor: C.pale, borderColor: C.line }]}>
      {icon && <Icon name={icon} size={13} width={2.4} color={dark ? C.onNavy : C.navy} />}
      <T w={600} size={12} color={dark ? C.onNavy : C.navy}>{text}</T>
    </View>
  );
}
export function H2({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return (
    <View style={[st.row, { justifyContent: 'space-between', marginTop: 6 }]}>
      <T accessibilityRole="header" w={700} size={17.5}>{title}</T>
      {action && <Pressable accessibilityRole="button" hitSlop={10} onPress={onPress} style={[st.row, { gap: 3 }]}><T w={600} size={13.5} color={C.teal}>{action}</T><Icon name="next" size={15} color={C.teal} /></Pressable>}
    </View>
  );
}
export function Segments({ items, value, onChange, dark }: { items: readonly string[]; value: number; onChange: (i: number) => void; dark?: boolean }) {
  return (
    <View accessibilityRole="tablist" style={[st.seg, dark ? { backgroundColor: 'rgba(255,255,255,0.12)' } : { backgroundColor: '#E6EAF6' }]}>
      {items.map((t, i) => {
        const on = i === value;
        return (
          <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(i)} style={[st.center, st.segItem, on && { backgroundColor: C.white, boxShadow: SHADOW.card }]}>
            <T w={on ? 700 : 500} size={13.5} color={on ? C.navy : dark ? C.onNavy : C.muted} numberOfLines={1}>{t}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Reference range as a bar: low zone, normal zone, high zone, and a marker for the result. */
export function RangeBar({ p, big }: { p: Param; big?: boolean }) {
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(0));
  const { num: v, min, max } = p;
  const ok = v !== null && min !== null && max !== null && max > min;
  const span = ok ? max! - min! : 1;
  let lo = ok ? min! - span * 0.6 : 0, hi = ok ? max! + span * 0.6 : 1;
  if (ok) { lo = Math.min(lo, v! - span * 0.15); hi = Math.max(hi, v! + span * 0.15); if (min! >= 0) lo = Math.max(lo, Math.min(0, v!)); }
  const pos = (n: number) => ((n - lo) / (hi - lo)) * w;
  useEffect(() => { if (ok && w) Animated.timing(x, { toValue: pos(v!), duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start(); });
  if (!ok) return null;
  const h = big ? 14 : 8;
  const f = FLAG[p.flag];
  return (
    <View accessible accessibilityLabel={`${p.value} ${p.unit}, range ${min} to ${max}, ${f.label}`} style={{ paddingTop: big ? 30 : 6, paddingBottom: big ? 22 : 16 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <>
          <View style={{ height: h, borderRadius: h / 2, overflow: 'hidden', flexDirection: 'row', backgroundColor: C.amberL }}>
            <View style={{ width: pos(min!), backgroundColor: '#F4DEC0' }} />
            <View style={{ width: pos(max!) - pos(min!), backgroundColor: '#BFE6DD' }} />
            <View style={{ flex: 1, backgroundColor: '#F1D2CB' }} />
          </View>
          {[min!, max!].map((n, i) => (
            <View key={i} style={{ position: 'absolute', left: pos(n) - 30, width: 60, top: (big ? 30 : 6) + h + 3, alignItems: 'center' }}>
              <T size={big ? 12.5 : 11} w={600} color={C.muted}>{n}</T>
            </View>
          ))}
          <Animated.View style={{ position: 'absolute', left: -(big ? 11 : 7), top: (big ? 30 : 6) + h / 2 - (big ? 11 : 7), transform: [{ translateX: x }] }}>
            <View style={{ width: big ? 22 : 14, height: big ? 22 : 14, borderRadius: 11, backgroundColor: f.fg, borderWidth: big ? 4 : 2.5, borderColor: C.white, boxShadow: '0px 2px 6px rgba(20,26,53,0.35)' }} />
            {big && <View style={{ position: 'absolute', top: -28, left: -40, width: 102, alignItems: 'center' }}><T w={800} size={13} color={f.fg}>{p.value}</T></View>}
          </Animated.View>
        </>
      )}
    </View>
  );
}

/** Donut of normal against out-of-range results. */
export function Donut({ size, parts, children }: { size: number; parts: { n: number; color: string }[]; children?: ReactNode }) {
  const sw = size * 0.12, r = (size - sw) / 2, len = 2 * Math.PI * r;
  const total = parts.reduce((a, p) => a + p.n, 0) || 1;
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((a, p) => a + (p.n / total) * len, 0));
  return (
    <View style={[st.center, { width: size, height: size }]}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.15)" strokeWidth={sw} fill="none" />
        {parts.map((p, i) => {
          if (p.n <= 0) return null;
          const l = (p.n / total) * len, off = starts[i];
          return <Circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={p.color} strokeWidth={sw} fill="none" strokeDasharray={[Math.max(0, l - 2), len]} strokeDashoffset={-off} />;
        })}
      </Svg>
      {children}
    </View>
  );
}

const TABS: { label: string; icon: IconName; href: Href; path: string }[] = [
  { label: 'Home', icon: 'home', href: '/home', path: '/home' },
  { label: 'Reports', icon: 'doc', href: '/reports', path: '/reports' },
  { label: 'History', icon: 'history', href: '/history', path: '/history' },
  { label: 'Consult', icon: 'steth', href: '/consult', path: '/consult' },
  { label: 'API', icon: 'plug', href: '/connect', path: '/connect' },
];
export function TabBar() {
  const path = usePathname();
  const safe = useSafeAreaInsets();
  return (
    <View style={[st.bar, { paddingBottom: Math.max(10, safe.bottom) }]}>
      {TABS.map((t) => {
        const on = path === t.path;
        return (
          <Pressable key={t.label} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { if (!on) router.replace(t.href); }} style={[st.center, { flex: 1, gap: 4, paddingTop: 9 }]}>
            <View style={[st.center, { width: 48, height: 30, borderRadius: 15, backgroundColor: on ? C.tealL : 'transparent' }]}><Icon name={t.icon} size={21} color={on ? C.tealD : C.grey} width={on ? 2.2 : 1.9} /></View>
            <T size={11.5} w={on ? 700 : 500} color={on ? C.navy : C.grey} numberOfLines={1}>{t.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Screen({ title, eyebrow, back, tabs, head, footer, children, scrollKey, right }: { title: string; eyebrow?: string; back?: boolean; tabs?: boolean; head?: ReactNode; footer?: ReactNode; children: ReactNode; scrollKey?: string | number; right?: ReactNode }) {
  const safe = useSafeAreaInsets();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { ref.current?.scrollTo({ y: 0, animated: false }); }, [scrollKey]);
  const bottom = (tabs ? BAR : 0) + (footer ? 84 : 0) + safe.bottom + 20;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[st.head, { paddingTop: safe.top + 12 }]}>
        <View style={[st.row, { gap: 10, minHeight: 44 }]}>
          {back && (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={[st.center, st.glass]}>
              <Icon name="back" color={C.white} />
            </Pressable>
          )}
          <View style={{ flex: 1 }}>
            {!!eyebrow && <T size={12.5} w={600} color={C.onNavy} numberOfLines={1}>{eyebrow}</T>}
            <T accessibilityRole="header" size={21} w={800} color={C.white} numberOfLines={2}>{title}</T>
          </View>
          {right}
        </View>
        {head}
      </View>
      <ScrollView ref={ref} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: bottom }}>{children}</ScrollView>
      {footer && <View style={[st.footer, { bottom: (tabs ? BAR : 0) + (tabs ? 0 : safe.bottom) + (tabs ? 0 : 10), paddingBottom: tabs ? 10 : 2 }]}>{footer}</View>}
      {tabs && <TabBar />}
    </View>
  );
}

export const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  center: { alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.white, borderRadius: 18, padding: 15, boxShadow: SHADOW.card },
  btn: { minHeight: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, boxShadow: SHADOW.lift },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 26, paddingHorizontal: 10, borderRadius: 13, alignSelf: 'flex-start' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 28, paddingHorizontal: 11, borderRadius: 14, borderWidth: 1, alignSelf: 'flex-start' },
  seg: { flexDirection: 'row', padding: 4, borderRadius: 14 },
  segItem: { flex: 1, height: 38, borderRadius: 11 },
  glass: { width: 42, height: 42, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.13)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' },
  head: { backgroundColor: C.navy, paddingHorizontal: 16, paddingBottom: 18, gap: 14, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  footer: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 2, backgroundColor: 'rgba(245,247,252,0.97)' },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, boxShadow: '0px -6px 18px -12px rgba(22,31,115,0.3)' },
  line: { height: 1, backgroundColor: C.line },
});
