import { LinearGradient } from 'expo-linear-gradient';
import { router, usePathname, type Href } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Image, Platform, Pressable, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { useInbox } from '@/state/inbox';
import { useStore } from '@/state/store';
import { ART, type ArtName } from './art';
import { ICONS, type IconName } from './icons';
import { BAR_SPACE, C, FONT, FOOTER_SPACE, SHADOW } from './theme';

/** Native driver is not available on web. */
export const NATIVE = Platform.OS !== 'web';
export const tap = () => {
  if (NATIVE) Haptics.selectionAsync().catch(() => {});
};

/* ---------- Text, icons, pictures ---------- */
type TProps = TextProps & { size?: number; w?: keyof typeof FONT; color?: string; center?: boolean; style?: StyleProp<TextStyle> };
export function T({ size = 14.5, w = 400, color = C.ink, center, style, ...p }: TProps) {
  return <Text maxFontSizeMultiplier={1.3} {...p} style={[{ fontFamily: FONT[w], fontSize: size, lineHeight: Math.round(size * (size > 19 ? 1.2 : 1.38)), color }, center && { textAlign: 'center' }, style]} />;
}

export function Icon({ name, size = 22, color = C.ink, width = 2, fill }: { name: IconName; size?: number; color?: string; width?: number; fill?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? color : 'none'}>
      <Path d={ICONS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Art({ name, height, style }: { name: ArtName; height: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ height, width: '100%', overflow: 'hidden' }, style]} accessible={false}>
      <SvgXml xml={ART[name]} width="100%" height="100%" />
    </View>
  );
}

export function Avatar({ photo, name, size = 44, ring }: { photo?: ImageSourcePropType; name: string; size?: number; ring?: string }) {
  const box = { width: size, height: size, borderRadius: size / 2, borderWidth: ring ? 2.5 : 0, borderColor: ring };
  if (photo) return <Image source={photo} style={box} accessibilityIgnoresInvertColors />;
  return (
    <View style={[box, st.center, { backgroundColor: C.white, boxShadow: SHADOW.chip }]}>
      <T w={700} size={size * 0.32} color={C.navy}>{name.split(' ').map((x) => x[0]).join('')}</T>
    </View>
  );
}

/** Raised icon tile from the HR Assist design. */
export function Chip({ icon, amber, size = 44 }: { icon: IconName; amber?: boolean; size?: number }) {
  return (
    <LinearGradient colors={amber ? [C.amberSoft, '#FFB38A'] : ['#F7F8FC', '#DDE2EE']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[st.center, { width: size, height: size, borderRadius: size * 0.34, boxShadow: SHADOW.chip }]}>
      <Icon name={icon} size={size * 0.5} color={amber ? C.ink : C.navy} />
    </LinearGradient>
  );
}

/* ---------- Surfaces ---------- */
export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const s = [st.card, style];
  if (!onPress) return <View style={s}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [s, pressed && { opacity: 0.8 }]}>
      {children}
    </Pressable>
  );
}

export function Row({ icon, amber, left, title, text, right, textColor = C.muted }: { icon?: IconName; amber?: boolean; left?: ReactNode; title: string; text?: string; right?: ReactNode; textColor?: string }) {
  return (
    <View style={st.row}>
      {left ?? (icon && <Chip icon={icon} amber={amber} />)}
      <View style={st.flex}>
        <T w={600} size={15}>{title}</T>
        {!!text && <T size={13} color={textColor}>{text}</T>}
      </View>
      {right}
    </View>
  );
}
export const Arrow = () => (
  <View style={[st.center, st.arrow]}>
    <Icon name="next" size={17} color={C.navy} />
  </View>
);
/** Rows with thin lines between them, inside one card. */
export function List({ children }: { children: ReactNode[] }) {
  return (
    <Card style={{ paddingVertical: 2 }}>
      {children.map((x, i) => <View key={i} style={[{ paddingVertical: 12 }, i > 0 && st.lineTop]}>{x}</View>)}
    </Card>
  );
}

export function Heading({ title, action, onPress, icon }: { title: string; action?: string; onPress?: () => void; icon?: IconName }) {
  return (
    <View style={[st.row, { minHeight: 34, marginTop: 8, justifyContent: 'space-between' }]}>
      <T accessibilityRole="header" w={700} size={18}>{title}</T>
      {action && (
        <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={[st.row, { gap: 5 }, icon && st.pill]}>
          {icon && <Icon name={icon} size={14} color={C.navy} />}
          <T w={600} size={13} color={C.navy}>{action}</T>
          {!icon && <Icon name="next" size={14} color={C.navy} />}
        </Pressable>
      )}
    </View>
  );
}

export function Tag({ text, kind = 'navy', icon }: { text: string; kind?: 'navy' | 'amber' | 'line'; icon?: IconName }) {
  const bg = { navy: C.navy, amber: C.amber, line: C.white }[kind];
  const ink = kind === 'navy' ? C.white : C.ink;
  return (
    <View style={[st.tag, { backgroundColor: bg }, kind === 'line' && { borderWidth: 1, borderColor: 'rgba(17,19,28,0.35)' }]}>
      {icon && <Icon name={icon} size={12} width={3} color={ink} />}
      <T w={700} size={11.5} color={ink}>{text}</T>
    </View>
  );
}

export function Box({ on, round }: { on: boolean; round?: boolean }) {
  return <View style={[st.center, st.box, round && { borderRadius: 15, width: 30, height: 30 }, on && { backgroundColor: C.navy, borderColor: C.navy }]}>{on && <Icon name="ok" size={15} width={3} color={C.white} />}</View>;
}

export function Facts({ items }: { items: readonly (readonly string[])[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 13 }}>
      {items.map(([k, v]) => (
        <View key={k} style={{ width: '50%', paddingRight: 10 }}>
          <T size={12.5} color={C.muted}>{k}</T>
          <T w={600}>{v}</T>
        </View>
      ))}
    </View>
  );
}

/* ---------- Buttons ---------- */
export function Btn({ title, onPress, kind = 'amber', icon, arrow, disabled, small, style }: { title: string; onPress?: () => void; kind?: 'amber' | 'navy' | 'white' | 'ghost'; icon?: IconName; arrow?: boolean; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle> }) {
  const ink = kind === 'navy' || kind === 'ghost' ? C.white : C.ink;
  const shine: [string, string] = kind === 'navy' ? ['rgba(255,255,255,0.2)', 'rgba(255,255,255,0)'] : ['rgba(255,255,255,0.42)', 'rgba(255,255,255,0)'];
  const bg = { amber: C.amber, navy: C.navy, white: C.white, ghost: 'transparent' }[kind];
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={() => { tap(); onPress?.(); }}
      style={({ pressed }) => [st.btn, { backgroundColor: bg }, small && st.btnSmall, kind === 'ghost' && { borderWidth: 1, borderColor: 'rgba(255,255,255,0.42)', boxShadow: undefined }, kind === 'white' && { borderTopWidth: 1.5, borderTopColor: C.amber }, disabled && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.98 }] }, style]}>
      {kind !== 'ghost' && kind !== 'white' && <LinearGradient pointerEvents="none" colors={shine} style={[StyleSheet.absoluteFill, { bottom: '45%' }]} />}
      {icon && <Icon name={icon} size={18} color={ink} />}
      <T w={700} size={small ? 14 : 15.5} color={ink}>{title}</T>
      {arrow && <Icon name="next" size={17} width={2.4} color={ink} />}
    </Pressable>
  );
}
export function RoundBtn({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [st.center, { width: 44, height: 44, borderRadius: 22, backgroundColor: C.navy, boxShadow: SHADOW.button }, pressed && { opacity: 0.8 }]}>
      <Icon name={icon} size={19} color={C.white} />
    </Pressable>
  );
}
export function Pills({ items, value, onChange }: { items: readonly string[]; value: number; onChange: (i: number) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {items.map((x, i) => (
        <Pressable key={x} accessibilityRole="button" accessibilityState={{ selected: i === value }} onPress={() => { tap(); onChange(i); }} style={[st.center, { height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: i === value ? C.amber : C.white, borderWidth: 1, borderColor: i === value ? C.amber : C.line }]}>
          <T w={600}>{x}</T>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/* ---------- Page frame ---------- */
export function Bell() {
  const n = useInbox().filter((x) => x.isNew).length;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Notifications, ${n} new`} onPress={() => router.push('/inbox')} style={[st.center, st.glass]}>
      <Icon name="bell" color={C.white} />
      {n > 0 && <View style={[st.center, st.badge]}><T w={700} size={11}>{n}</T></View>}
    </Pressable>
  );
}

function Segments({ items, value, onChange }: { items: readonly string[]; value: number; onChange: (i: number) => void }) {
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(value));
  useEffect(() => {
    Animated.timing(x, { toValue: value, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [value, x]);
  const one = (w - 8) / items.length;
  return (
    <View accessibilityRole="tablist" style={st.seg} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && <Animated.View style={[st.segPill, { width: one, transform: [{ translateX: x.interpolate({ inputRange: [0, items.length - 1], outputRange: [0, one * (items.length - 1)] }) }] }]} />}
      {items.map((t, i) => (
        <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: i === value }} onPress={() => { tap(); onChange(i); }} style={[st.center, { flex: 1, height: 40 }]}>
          <T w={i === value ? 700 : 500} size={13.5} color={i === value ? C.ink : C.onNavy} numberOfLines={1}>{t}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Screen({ title, eyebrow, tabs, tab = 0, onTab, headerExtra, footer, children, scrollKey }: { title: string; eyebrow: string; tabs?: readonly string[]; tab?: number; onTab?: (i: number) => void; headerExtra?: ReactNode; footer?: ReactNode; children: ReactNode; scrollKey?: string | number }) {
  const safe = useSafeAreaInsets();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { ref.current?.scrollTo({ y: 0, animated: false }); }, [scrollKey]);
  return (
    <View style={{ flex: 1, backgroundColor: C.grey }}>
      <View style={[st.header, { paddingTop: safe.top + 12 }]}>
        <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)']} start={{ x: 1, y: 0 }} end={{ x: 0.35, y: 0.8 }} style={[StyleSheet.absoluteFill, { borderBottomLeftRadius: 26, borderBottomRightRadius: 26 }]} />
        <View style={[st.row, { gap: 10 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={[st.center, st.glass]}>
            <Icon name="back" color={C.white} />
          </Pressable>
          <View style={st.flex}>
            <T size={12.5} w={500} color={C.onNavy} numberOfLines={1}>{eyebrow}</T>
            <T accessibilityRole="header" size={21} w={700} color={C.white} numberOfLines={1}>{title}</T>
          </View>
          <Bell />
        </View>
        {tabs && <Segments items={tabs} value={tab} onChange={(i) => onTab?.(i)} />}
        {headerExtra}
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView ref={ref} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: (footer ? FOOTER_SPACE : BAR_SPACE) + safe.bottom }}>
        {children}
      </ScrollView>
      </KeyboardAvoidingView>
      {footer && <View style={[st.footer, { bottom: 92 + safe.bottom }]}>{footer}</View>}
      <BottomBar />
    </View>
  );
}

const SIDE: { label: string; icon: IconName; href: Href; path: string }[] = [
  { label: 'Home', icon: 'home', href: '/home', path: '/home' },
  { label: 'Quick dials', icon: 'dial', href: '/dials', path: '/dials' },
  { label: 'People', icon: 'people', href: '/people', path: '/people' },
  { label: 'Profile', icon: 'me', href: '/profile', path: '/profile' },
];

export function BottomBar() {
  const { s, set } = useStore();
  const path = usePathname();
  const safe = useSafeAreaInsets();
  const [turn] = useState(() => new Animated.Value(s.role === 'manager' ? 1 : 0));
  useEffect(() => {
    Animated.spring(turn, { toValue: s.role === 'manager' ? 1 : 0, friction: 8, useNativeDriver: NATIVE }).start();
  }, [s.role, turn]);
  const item = (x: (typeof SIDE)[number]) => {
    const on = path === x.path;
    return (
      <Pressable key={x.label} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); if (x.path === '/home') router.dismissTo('/home'); else if (!on) router.push(x.href); }} style={[st.center, { flex: 1, gap: 3 }]}>
        <Icon name={x.icon} color={on ? C.navy : 'rgba(17,19,28,0.66)'} width={1.9} fill={on} />
        <T size={11} w={on ? 700 : 500} color={on ? C.navy : 'rgba(17,19,28,0.7)'} numberOfLines={1}>{x.label}</T>
      </Pressable>
    );
  };
  const flip = () => {
    tap();
    set((o) => ({ role: o.role === 'manager' ? 'employee' : 'manager' }));
    router.dismissTo('/home');
  };
  const face = (from: string, to: string) => ({ backfaceVisibility: 'hidden' as const, transform: [{ perspective: 500 }, { rotateY: turn.interpolate({ inputRange: [0, 1], outputRange: [from, to] }) }] });
  return (
    <View style={[st.bar, { bottom: 12 + safe.bottom }]}>
      {SIDE.slice(0, 2).map(item)}
      <Pressable accessibilityRole="button" accessibilityLabel={`Switch to ${s.role === 'manager' ? 'employee' : 'manager'} view`} onPress={flip} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 5 }}>
        <View style={{ position: 'absolute', top: -24, width: 58, height: 58 }}>
          <Animated.View style={[st.center, st.coin, { backgroundColor: C.navy, borderColor: C.white }, face('0deg', '180deg')]}><Icon name="me" size={26} color={C.white} width={1.9} /></Animated.View>
          <Animated.View style={[st.center, st.coin, { backgroundColor: C.white, borderColor: '#F4F5F9' }, face('180deg', '360deg')]}><Icon name="tie" size={29} color={C.navy} width={1.7} /></Animated.View>
        </View>
        <View style={[st.row, { gap: 3 }]}>
          <Icon name="flip" size={11} width={2.6} color={C.navy} />
          <T size={11} w={700} color={C.navy}>{s.role === 'manager' ? 'Manager' : 'Employee'}</T>
        </View>
      </Pressable>
      {SIDE.slice(2).map(item)}
    </View>
  );
}

export const st = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lineTop: { borderTopWidth: 1, borderTopColor: C.line },
  card: { borderRadius: 20, padding: 14, backgroundColor: C.white, boxShadow: SHADOW.card },
  arrow: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.white, borderWidth: 1, borderColor: 'rgba(17,19,28,0.07)' },
  pill: { height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', height: 24, paddingHorizontal: 10, borderRadius: 12 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 1.5, borderColor: 'rgba(18,21,33,0.35)', backgroundColor: C.white },
  btn: { minHeight: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 14, overflow: 'hidden', boxShadow: SHADOW.button },
  btnSmall: { minHeight: 40, borderRadius: 20, paddingHorizontal: 18 },
  glass: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.13)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)' },
  badge: { position: 'absolute', top: -5, right: -5, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.amber, borderWidth: 2, borderColor: C.navy, paddingHorizontal: 3 },
  header: { backgroundColor: C.navy, paddingHorizontal: 16, paddingBottom: 16, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, gap: 12, boxShadow: SHADOW.card, zIndex: 2 },
  seg: { flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.13)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  segPill: { position: 'absolute', left: 3, top: 3, bottom: 3, borderRadius: 12, backgroundColor: C.white, borderBottomWidth: 3, borderBottomColor: C.amber },
  footer: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', gap: 10 },
  bar: { position: 'absolute', left: 12, right: 12, height: 64, borderRadius: 32, flexDirection: 'row', paddingHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.97)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', boxShadow: '0px 18px 36px -12px rgba(17,19,28,0.4)' },
  coin: { position: 'absolute', width: 58, height: 58, borderRadius: 29, borderWidth: 3.5, boxShadow: '0px 10px 20px -6px rgba(17,19,28,0.5)' },
});
