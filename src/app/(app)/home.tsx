import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { counts, showDate } from '@/api/normalize';
import { apptWhen, checkups, doctor } from '@/data/care';
import { EMPLOYEE, useStore } from '@/state/store';
import { Btn, Card, Chip, Donut, H2, Icon, Screen, st, T } from '@/ui/base';
import { ParamRow, titleCase } from '@/ui/report';
import { C } from '@/ui/theme';

/** Health drives shown on Home. Sample titles from the Employee Wellness journey map. */
const DRIVES = [['Know your cholesterol', 'Free lipid test this month'], ['Blood pressure camp', 'At the medical centre'], ['Diabetes screening', 'For employees over 40']];

export default function Home() {
  const { s } = useStore();
  const years = checkups(s.reports);
  const latest = years[0]?.reports[0];
  const prev = years[1]?.reports.find((r) => r.serviceId === latest?.serviceId);
  const c = latest ? counts(latest) : null;
  const out = latest ? latest.params.filter((p) => p.flag !== 'normal' && p.flag !== 'text').sort((a, b) => (b.flag === 'critical' ? 1 : 0) - (a.flag === 'critical' ? 1 : 0)) : [];
  const moved = latest && prev ? out.filter((p) => prev.params.find((q) => q.fieldId === p.fieldId)?.flag === 'normal').length : 0;
  const appt = s.appts.find((a) => a.status === 'booked');
  const due = latest?.orderedAt ? new Date(latest.orderedAt.getFullYear() + 1, latest.orderedAt.getMonth(), 1) : null;
  const h = new Date().getHours();
  return (
    <Screen tabs eyebrow={h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'} title={EMPLOYEE.first}
      right={<Pressable accessibilityRole="button" accessibilityLabel="Profile" onPress={() => router.push('/profile')} style={[st.center, st.glass]}><Icon name="me" color={C.white} /></Pressable>}
      head={<Chip tone="dark" icon={s.mode === 'live' ? 'plug' : 'doc'} text={s.mode === 'live' ? 'Live hospital API' : 'Sample data from the API document'} />}>
      {s.running && !latest && <Card style={st.row}><ActivityIndicator color={C.teal} /><T>Fetching your reports from the hospital</T></Card>}
      {!s.running && !latest && (
        <Card style={{ gap: 10 }}>
          <T w={700} size={16}>No reports yet</T>
          <T color={C.muted}>{s.error || 'Connect to the hospital API to fetch your results.'}</T>
          <Btn kind="navy" icon="plug" title="Open hospital API" onPress={() => router.replace('/connect')} />
        </Card>
      )}
      {latest && c && (
        <Card onPress={() => router.push({ pathname: '/report', params: { r: latest.id } })} label="Open latest report" style={{ backgroundColor: C.navyD, padding: 18, gap: 14 }}>
          <View style={[st.row, { justifyContent: 'space-between' }]}>
            <T w={700} size={12} color="#7FE0CF" style={{ letterSpacing: 1 }}>ANNUAL CHECKUP {years[0].year}</T>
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
      {latest && (appt ? (
        <Card onPress={() => router.replace('/consult')} label="Open consultation" style={[st.row, { borderLeftWidth: 4, borderLeftColor: C.teal }]}>
          <View style={[st.center, { width: 46, height: 46, borderRadius: 14, backgroundColor: C.tealL }]}><Icon name="cal" color={C.tealD} /></View>
          <View style={{ flex: 1 }}>
            <T w={700} size={15}>Consultation booked</T>
            <T size={13} color={C.muted}>{doctor(appt.doctorId).title} · {apptWhen(appt)}</T>
            <T size={13} color={C.muted}>{appt.mode}{appt.share ? ' · report shared' : ''}</T>
          </View>
          <Icon name="next" size={18} color={C.grey} />
        </Card>
      ) : (
        <Card style={{ gap: 12, backgroundColor: C.tealL, boxShadow: undefined }}>
          <View style={[st.row, { alignItems: 'flex-start' }]}>
            <Icon name="steth" size={24} color={C.tealD} />
            <View style={{ flex: 1 }}>
              <T w={700} size={15.5}>Discuss your report with an MSIL doctor</T>
              <T size={13.5} color={C.muted}>Book a consultation at the medical centre or by video call.</T>
            </View>
          </View>
          <Btn title="Book a consultation" icon="cal" onPress={() => router.push({ pathname: '/book', params: { r: latest.id } })} />
        </Card>
      ))}
      {latest && out.length > 0 && (
        <>
          <H2 title="Needs attention" action="All results" onPress={() => router.push({ pathname: '/report', params: { r: latest.id } })} />
          {moved > 0 && (
            <Pressable accessibilityRole="button" onPress={() => router.replace('/history')} style={[st.row, { gap: 8, backgroundColor: C.rustL, borderRadius: 12, padding: 11 }]}>
              <Icon name="trend" size={18} color={C.rust} />
              <T size={13.5} w={600} color={C.rust} style={{ flex: 1 }}>{moved} of these were normal at your {years[1].year} checkup</T>
              <Icon name="next" size={16} color={C.rust} />
            </Pressable>
          )}
          <Card style={{ paddingVertical: 4 }}>
            {out.slice(0, 4).map((p, i) => <View key={p.key} style={i ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}><ParamRow p={p} report={latest} compact /></View>)}
          </Card>
        </>
      )}
      {due && (
        <Card style={[st.row, { alignItems: 'flex-start' }]}>
          <View style={[st.center, { width: 46, height: 46, borderRadius: 14, backgroundColor: C.pale }]}><Icon name="bell" color={C.navy} /></View>
          <View style={{ flex: 1 }}>
            <T w={700} size={15}>Next annual checkup from {showDate(due).replace(/^\d+ /, '')}</T>
            <T size={13} color={C.muted}>Funded by MSIL. Pathology, radiology and a physical examination; your spouse is covered too. You will be notified when the window opens.</T>
          </View>
        </Card>
      )}
      <H2 title="Health drives" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
        {DRIVES.map(([t, d]) => (
          <View key={t} style={{ width: 200, borderRadius: 16, padding: 14, backgroundColor: C.white, gap: 6, boxShadow: '0px 6px 18px -12px rgba(22,31,115,0.35)' }}>
            <Icon name="spark" size={20} color={C.amber} />
            <T w={700} size={14.5}>{t}</T>
            <T size={12.5} color={C.muted}>{d}</T>
          </View>
        ))}
      </ScrollView>
      <T size={12} color={C.grey}>Sample drives. The medical centre will target these by plant and age group.</T>
      <Card style={[st.row, { backgroundColor: C.pale, boxShadow: undefined }]}>
        <Icon name="shield" size={20} color={C.navy} />
        <T size={13} color={C.muted} style={{ flex: 1 }}>Results come from the hospital as values. The MSIL medical centre explains them; this app does not diagnose.</T>
      </Card>
    </Screen>
  );
}
