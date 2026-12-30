import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { series } from '@/data/care';
import { useStore } from '@/state/store';
import { Card, Icon, Pill, RangeBar, Screen, st, T } from '@/ui/base';
import { titleCase } from '@/ui/report';
import { C, FLAG } from '@/ui/theme';
import { Trend } from '@/ui/trend';

export default function ParamScreen() {
  const { r: rid, k } = useLocalSearchParams<{ r: string; k: string }>();
  const { s, report } = useStore();
  const r = report(rid);
  const p = r?.params.find((x) => x.key === k);
  const [raw, setRaw] = useState(false);
  if (!r || !p) return <Redirect href="/reports" />;
  const f = FLAG[p.flag];
  const word = p.flag === 'high' ? 'above' : p.flag === 'low' ? 'below' : p.flag === 'critical' ? 'at a critical level against' : 'within';
  const facts: [string, string][] = [
    ['Reference range', `${p.refText || 'Not given'} ${p.unit}`], ['Unit', p.unit || 'Not given'],
    ['Critical low', p.panicLow !== null ? String(p.panicLow) : 'Not set'], ['Critical high', p.panicHigh !== null ? String(p.panicHigh) : 'Not set'],
    ['Hospital abnormal flag', p.hospitalAbnormal ? 'Yes' : 'No'], ['Hospital critical flag', p.hospitalCritical ? 'Yes' : 'No'],
  ];
  return (
    <Screen back eyebrow={titleCase(r.serviceName)} title={p.name}>
      <Card style={{ gap: 6, paddingTop: 18 }}>
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          <T w={800} size={38} color={p.flag === 'normal' ? C.ink : f.fg}>{p.value}<T w={500} size={16} color={C.muted}> {p.unit}</T></T>
          <Pill flag={p.flag} />
        </View>
        <T size={14} color={C.muted}>This result is {word} the hospital’s reference range{p.section ? ` (${p.section})` : ''}.</T>
        <RangeBar p={p} big />
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          {[['Low', '#F4DEC0'], ['Normal', '#BFE6DD'], ['High', '#F1D2CB']].map(([l, c]) => <View key={l} style={[st.row, { gap: 6 }]}><View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: c }} /><T size={12.5} color={C.muted}>{l}</T></View>)}
        </View>
      </Card>
      {series(s.reports, p.fieldId).length > 1 && (
        <Card style={{ gap: 6 }}>
          <T w={700} size={15}>Across your checkups</T>
          <Trend points={series(s.reports, p.fieldId)} />
          {s.reports.some((x) => x.demo) && <T size={11.5} color={C.grey}>Earlier years are demo data.</T>}
        </Card>
      )}
      <Card style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
        {facts.map(([a, b]) => <View key={a} style={{ width: '50%', paddingRight: 8 }}><T size={12} color={C.muted}>{a}</T><T w={600} size={14.5}>{b}</T></View>)}
      </Card>
      <Card style={[st.row, { backgroundColor: C.pale, boxShadow: undefined, alignItems: 'flex-start' }]}>
        <Icon name="heart" size={20} color={C.navy} />
        <T size={13.5} color={C.muted} style={{ flex: 1 }}>Ranges are set by the hospital lab. Please discuss any result outside the range with the MSIL medical centre.</T>
      </Card>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: raw }} onPress={() => setRaw(!raw)} style={[st.row, { justifyContent: 'space-between', minHeight: 44 }]}>
        <View style={[st.row, { gap: 8 }]}><Icon name="code" size={18} color={C.navy} /><T w={600} color={C.navy}>As received from the hospital</T></View>
        <Icon name={raw ? 'down' : 'next'} size={18} color={C.navy} />
      </Pressable>
      {raw && (
        <Card style={{ gap: 6 }}>
          {Object.entries(p.raw).map(([a, b]) => (
            <View key={a} style={[st.row, { alignItems: 'flex-start', gap: 10 }]}>
              <T size={12.5} color={C.muted} style={{ width: 128 }}>{a}</T>
              <T size={12.5} w={600} style={{ flex: 1 }}>{b === null ? 'null' : b === '' ? '""' : String(b)}</T>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
