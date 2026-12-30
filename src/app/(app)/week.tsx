import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { clock, duration, minutesLeft, needsFridayNudge, WEEK } from '@/data/rules';
import { api } from '@/services/api';
import { Arrow, Card, Heading, Row, Screen, st, T, Tag } from '@/ui/base';
import { C } from '@/ui/theme';

type Week = Awaited<ReturnType<typeof api.week>>;
const short = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

export default function MyWeek() {
  const [w, setW] = useState<Week | null>(null);
  useEffect(() => { api.week().then(setW); }, []);
  if (!w) return <Screen title="My week" eyebrow="Mon 11 to Fri 15 Jan"><T color={C.muted}>Loading your hours</T></Screen>;
  const done = w.days.reduce((a, d) => a + d[1], 0);
  const left = minutesLeft(done);
  const bars: [string, number][] = [...w.days, ['Today', left]];
  const top = Math.max(...bars.map((b) => b[1]));
  return (
    <Screen title="My week" eyebrow="Mon 11 to Fri 15 Jan">
      <View style={{ backgroundColor: C.navy, borderRadius: 24, padding: 20 }}>
        <T w={700} size={13} color={C.amber}>Left to complete {WEEK.targetMinutes / 60} hours</T>
        <T w={700} size={46} color={C.white} style={{ marginTop: 2, marginBottom: 12, letterSpacing: -1 }}>{duration(left)}</T>
        <View style={{ height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.15)' }}><View style={{ height: 12, width: `${(done / WEEK.targetMinutes) * 100}%`, backgroundColor: C.amber }} /></View>
        <View style={[st.row, { justifyContent: 'space-between', marginTop: 7 }]}><T size={13} color={C.onNavy}>{duration(done)} completed</T><T size={13} color={C.onNavy}>{WEEK.targetMinutes / 60} h</T></View>
      </View>
      <Card style={{ backgroundColor: '#FFE9DD' }}><Row icon="clock" amber title={`Stay until ${clock(w.inTime + left)} today`} text={`You came in at ${clock(w.inTime)}. The hotel bus leaves at 6:45 PM.`} textColor="rgba(17,19,28,0.75)" /></Card>
      <Heading title="Day by day" />
      <Card style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', padding: 16 }}>
        {bars.map(([d, m], i) => (
          <View key={d} accessible accessibilityLabel={`${d}, ${duration(m)}`} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <T w={700} size={13}>{short(m)}</T>
            <LinearGradient colors={i === 4 ? ['#FFD166', C.amber] : [C.navyLight, C.navy]} style={{ width: '100%', height: (m / top) * 100, borderTopLeftRadius: 12, borderTopRightRadius: 12, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 }} />
            <T size={12.5} w={i === 4 ? 700 : 400} color={i === 4 ? C.ink : C.muted}>{d}</T>
          </View>
        ))}
      </Card>
      <Card><Row icon="bell" title="Friday reminder" text={`Sent when more than ${WEEK.fridayLimitMinutes / 60} hours are left`} right={<Tag text={needsFridayNudge(done) ? 'Sent' : 'Not needed'} kind={needsFridayNudge(done) ? 'amber' : 'line'} />} /></Card>
      <Card onPress={() => router.push('/leave')}><Row icon="leave" title="Need time off?" text="Apply for leave in a few taps" right={<Arrow />} /></Card>
    </Screen>
  );
}
