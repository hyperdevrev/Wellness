import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { counts, showDate } from '@/api/normalize';
import { EMPLOYEE, useStore } from '@/state/store';
import { Btn, Card, Chip, Donut, H2, Icon, Screen, st, T } from '@/ui/base';
import { ParamRow, ReportCard, titleCase } from '@/ui/report';
import { C } from '@/ui/theme';

export default function Home() {
  const { s } = useStore();
  const ready = s.reports.filter((r) => r.status === 'ready');
  const pending = s.reports.filter((r) => r.status === 'pending');
  const latest = ready[0];
  const c = latest ? counts(latest) : null;
  const out = latest ? latest.params.filter((p) => p.flag !== 'normal' && p.flag !== 'text').sort((a, b) => (a.flag === 'critical' ? -1 : 0) - (b.flag === 'critical' ? -1 : 0)) : [];
  const h = new Date().getHours();
  return (
    <Screen tabs eyebrow={h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'} title={EMPLOYEE.first}
      head={<View style={[st.row, { gap: 8 }]}><Chip tone="dark" icon={s.mode === 'live' ? 'plug' : 'doc'} text={s.mode === 'live' ? 'Live hospital API' : 'Sample data from the API document'} /></View>}>
      {s.running && !latest && <Card style={[st.row]}><ActivityIndicator color={C.teal} /><T>Fetching your reports from the hospital</T></Card>}
      {!s.running && !latest && !pending.length && (
        <Card style={{ gap: 10 }}>
          <T w={700} size={16}>No reports yet</T>
          <T color={C.muted}>{s.error || 'Connect to the hospital API to fetch your results.'}</T>
          <Btn kind="navy" icon="plug" title="Open hospital API" onPress={() => router.replace('/connect')} />
        </Card>
      )}
      {latest && c && (
        <Card onPress={() => router.push({ pathname: '/report', params: { r: latest.id } })} label="Open latest report" style={{ backgroundColor: C.navyD, padding: 18, gap: 14 }}>
          <View style={[st.row, { justifyContent: 'space-between' }]}>
            <T w={700} size={12} color="#7FE0CF" style={{ letterSpacing: 1 }}>LATEST REPORT</T>
            <T size={12.5} color={C.onNavy}>{showDate(latest.orderedAt)}</T>
          </View>
          <View style={[st.row, { gap: 18 }]}>
            <Donut size={104} parts={[{ n: c.total - c.out, color: C.teal }, { n: c.out - c.critical, color: '#F08A6E' }, { n: c.critical, color: '#FF5D73' }]}>
              <T w={800} size={28} color={C.white}>{c.out}</T>
              <T size={11} color={C.onNavy}>of {c.total}</T>
            </Donut>
            <View style={{ flex: 1, gap: 4 }}>
              <T w={800} size={17.5} color={C.white}>{titleCase(latest.serviceName)}</T>
              <T size={13.5} color={C.onNavy}>{c.out} results outside the reference range{c.critical ? `, ${c.critical} critical` : ''}</T>
              <View style={[st.row, { gap: 6, marginTop: 6 }]}><T w={700} size={14} color="#7FE0CF">View report</T><Icon name="next" size={16} color="#7FE0CF" /></View>
            </View>
          </View>
        </Card>
      )}
      {latest && out.length > 0 && (
        <>
          <H2 title="Needs attention" action="All results" onPress={() => router.push({ pathname: '/report', params: { r: latest.id } })} />
          <Card style={{ paddingVertical: 4 }}>
            {out.map((p, i) => <View key={p.key} style={i ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}><ParamRow p={p} report={latest} compact /></View>)}
          </Card>
        </>
      )}
      {pending.length > 0 && (
        <>
          <H2 title="Awaiting results" />
          {pending.map((r) => <ReportCard key={r.id} r={r} />)}
        </>
      )}
      <Card style={[st.row, { backgroundColor: C.pale, boxShadow: undefined }]}>
        <Icon name="shield" size={20} color={C.navy} />
        <T size={13} color={C.muted} style={{ flex: 1 }}>Results come from the hospital as values. The MSIL medical centre explains them; this app does not diagnose.</T>
      </Card>
    </Screen>
  );
}
