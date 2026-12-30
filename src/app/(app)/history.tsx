import { router } from 'expo-router';
import { View } from 'react-native';
import { counts, showDate } from '@/api/normalize';
import { checkups, series } from '@/data/care';
import { useStore } from '@/state/store';
import { Card, Chip, H2, Icon, Pill, Screen, st, T } from '@/ui/base';
import { titleCase } from '@/ui/report';
import { C } from '@/ui/theme';
import { Trend } from '@/ui/trend';

/** Every checkup on record, and how each result has moved. */
export default function History() {
  const { s } = useStore();
  const years = checkups(s.reports);
  const latest = years[0]?.reports[0];
  const tracked = latest ? latest.params.filter((p) => p.num !== null).map((p) => ({ p, pts: series(s.reports, p.fieldId) })).filter((x) => x.pts.length > 1) : [];
  const order = (f: string) => (f === 'normal' ? 1 : 0);
  tracked.sort((a, b) => order(a.p.flag) - order(b.p.flag));
  return (
    <Screen tabs eyebrow="Health record" title="History">
      {years.length < 2 && <Card><T color={C.muted}>Earlier checkups appear here once the hospital returns them for past dates.</T></Card>}
      <H2 title="Checkups" />
      {years.map(({ year, reports }) => (
        <View key={year} style={{ gap: 8 }}>
          {reports.map((r) => {
            const c = counts(r);
            return (
              <Card key={r.id} onPress={() => router.push({ pathname: '/report', params: { r: r.id } })} label={`Checkup ${year}`} style={[st.row]}>
                <View style={[st.center, { width: 58, height: 58, borderRadius: 16, backgroundColor: year === years[0].year ? C.navy : C.pale }]}>
                  <T w={800} size={17} color={year === years[0].year ? C.white : C.navy}>{year}</T>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T w={700} size={15}>{titleCase(r.serviceName)}</T>
                  <T size={13} color={C.muted}>{showDate(r.orderedAt)} · Lab no. {r.labNo}</T>
                  <View style={[st.row, { gap: 8, marginTop: 2 }]}>
                    <T w={700} size={13} color={c.out ? C.rust : C.tealD}>{c.out ? `${c.out} of ${c.total} out of range` : `All ${c.total} in range`}</T>
                    {r.demo && <Chip text="Demo data" />}
                  </View>
                </View>
                <Icon name="next" size={18} color={C.grey} />
              </Card>
            );
          })}
        </View>
      ))}
      {tracked.length > 0 && latest && (
        <>
          <H2 title="Trends" />
          <T size={13} color={C.muted} style={{ marginTop: -8 }}>Each result across your checkups. The green band is the reference range.</T>
          {tracked.map(({ p, pts }) => (
            <Card key={p.key} onPress={() => router.push({ pathname: '/param', params: { r: latest.id, k: p.key } })} label={`${p.name} trend`} style={{ gap: 6 }}>
              <View style={[st.row, { justifyContent: 'space-between' }]}>
                <View style={{ flex: 1 }}>
                  <T w={600} size={14.5}>{p.name}</T>
                  <T size={12.5} color={C.muted}>{pts.map((x) => x.p.value).join(' → ')} {p.unit}</T>
                </View>
                <Pill flag={p.flag} small />
              </View>
              <Trend points={pts} height={54} mini />
            </Card>
          ))}
        </>
      )}
      {years.some((y) => y.reports.some((r) => r.demo)) && <T size={12} color={C.grey}>Checkups marked “Demo data” are made-up examples to show this screen. The hospital’s API document has one report only.</T>}
    </Screen>
  );
}
