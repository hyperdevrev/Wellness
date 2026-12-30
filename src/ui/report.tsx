import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { counts, showDate } from '@/api/normalize';
import type { Param, Report } from '@/api/types';
import { Card, Chip, Icon, Pill, RangeBar, st, T } from './base';
import { C } from './theme';

export function ParamRow({ p, report, compact }: { p: Param; report: Report; compact?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${p.name}, ${p.value} ${p.unit}`} onPress={() => router.push({ pathname: '/param', params: { r: report.id, k: p.key } })}
      style={({ pressed }) => [{ paddingVertical: compact ? 11 : 13 }, pressed && { opacity: 0.6 }]}>
      <View style={[st.row, { alignItems: 'flex-start' }]}>
        <View style={{ flex: 1 }}>
          <T w={600} size={15}>{p.name}</T>
          {!compact && <T size={12.5} color={C.muted}>Range {p.refText || 'not given'} {p.unit}</T>}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <T w={800} size={17} color={p.flag === 'normal' ? C.ink : undefined} style={p.flag !== 'normal' && p.flag !== 'text' ? { color: { high: C.rust, low: C.amber, critical: C.red }[p.flag] } : undefined}>
            {p.value} <T size={12} w={500} color={C.muted}>{p.unit}</T>
          </T>
          <Pill flag={p.flag} small />
        </View>
      </View>
      {!compact && <RangeBar p={p} />}
    </Pressable>
  );
}

export function ReportCard({ r }: { r: Report }) {
  const c = counts(r);
  const pending = r.status === 'pending';
  return (
    <Card onPress={() => router.push({ pathname: '/report', params: { r: r.id } })} label={`${r.serviceName}, ${pending ? r.statusText : `${c.out} out of range`}`} style={{ gap: 12 }}>
      <View style={[st.row, { alignItems: 'flex-start' }]}>
        <View style={[st.center, { width: 46, height: 46, borderRadius: 14, backgroundColor: pending ? C.amberL : C.tealL }]}>
          <Icon name={/radio|imag/i.test(r.station) ? 'scan' : 'flask'} size={22} color={pending ? C.amber : C.tealD} />
        </View>
        <View style={{ flex: 1 }}>
          <T w={700} size={15.5}>{titleCase(r.serviceName)}</T>
          <T size={13} color={C.muted}>{r.station} · Lab no. {r.labNo}</T>
          <T size={13} color={C.muted}>Ordered {showDate(r.orderedAt)}</T>
          {r.demo && <View style={{ marginTop: 6 }}><Chip text="Demo data" /></View>}
        </View>
        <Icon name="next" size={18} color={C.grey} />
      </View>
      {pending ? (
        <View style={[st.row, { gap: 8, backgroundColor: C.amberL, borderRadius: 12, padding: 10 }]}>
          <Icon name="clock" size={17} color={C.amber} />
          <T w={600} size={13.5} color={C.amber} style={{ flex: 1 }}>{r.statusText} · results will appear here</T>
        </View>
      ) : (
        <View style={[st.row, { gap: 10 }]}>
          <Bar n={c.total - c.out} out={c.out - c.critical} crit={c.critical} />
          <T w={700} size={13.5} color={c.out ? C.rust : C.tealD}>{c.out ? `${c.out} of ${c.total} out of range` : `All ${c.total} in range`}</T>
        </View>
      )}
    </Card>
  );
}
function Bar({ n, out, crit }: { n: number; out: number; crit: number }) {
  return (
    <View style={{ flex: 1, height: 8, borderRadius: 4, overflow: 'hidden', flexDirection: 'row', backgroundColor: C.line }}>
      <View style={{ flex: n, backgroundColor: C.teal }} /><View style={{ flex: out, backgroundColor: C.rust }} /><View style={{ flex: crit, backgroundColor: C.red }} />
    </View>
  );
}
/** "COMPLETE BLOOD COUNT (CBC)" → "Complete Blood Count (CBC)". */
export const titleCase = (s: string) => s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\(([a-z]+)\)/gi, (m, g: string) => `(${g.toUpperCase()})`).replace(/\bMri\b/, 'MRI');
