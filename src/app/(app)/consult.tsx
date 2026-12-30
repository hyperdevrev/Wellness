import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { apptWhen, checkups, DOCTORS, doctor } from '@/data/care';
import { useStore } from '@/state/store';
import { Btn, Card, Chip, H2, Icon, Screen, st, T } from '@/ui/base';
import { titleCase } from '@/ui/report';
import { C } from '@/ui/theme';

export default function Consult() {
  const { s, report, cancel } = useStore();
  const [ask, setAsk] = useState('');
  const latest = checkups(s.reports)[0]?.reports[0];
  const upcoming = s.appts.filter((a) => a.status === 'booked');
  const past = s.appts.filter((a) => a.status !== 'booked');
  return (
    <Screen tabs eyebrow="MSIL medical centre" title="Consultations"
      footer={<Btn icon="cal" title="Book a consultation" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/book', params: latest ? { r: latest.id } : {} })} />}>
      {!upcoming.length && (
        <Card style={{ gap: 6 }}>
          <T w={700} size={16}>No consultation booked</T>
          <T color={C.muted}>Once your report is ready, book time with an MSIL doctor. You can share the report so the doctor reads it before you meet.</T>
        </Card>
      )}
      {upcoming.map((a) => {
        const d = doctor(a.doctorId);
        const r = report(a.reportId);
        return (
          <Card key={a.id} style={{ gap: 12, borderLeftWidth: 4, borderLeftColor: C.teal }}>
            <View style={[st.row, { alignItems: 'flex-start' }]}>
              <View style={[st.center, { width: 46, height: 46, borderRadius: 14, backgroundColor: C.tealL }]}><Icon name={a.mode === 'Video call' ? 'video' : 'steth'} color={C.tealD} /></View>
              <View style={{ flex: 1 }}>
                <T w={700} size={15.5}>{d.title}</T>
                <T size={13} color={C.muted}>{a.mode === 'Video call' ? 'Video call' : d.place}</T>
                <T w={700} size={14.5} color={C.navy} style={{ marginTop: 4 }}>{apptWhen(a)}</T>
              </View>
            </View>
            {r && <View style={[st.row, { gap: 8, flexWrap: 'wrap' }]}><Chip icon="doc" text={titleCase(r.serviceName).replace(' (CBC)', '')} /><Chip icon={a.share ? 'ok' : 'x'} text={a.share ? 'Report shared with doctor' : 'Report not shared'} /></View>}
            {ask === a.id ? (
              <View style={{ gap: 8 }}>
                <T w={600}>Cancel this consultation?</T>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Btn kind="line" title="Keep it" style={{ flex: 1 }} onPress={() => setAsk('')} />
                  <Btn kind="navy" title="Cancel it" style={{ flex: 1 }} onPress={() => { cancel(a.id); setAsk(''); }} />
                </View>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Btn kind="line" title="Reschedule" style={{ flex: 1, minHeight: 44 }} onPress={() => router.push({ pathname: '/book', params: { r: a.reportId, a: a.id } })} />
                <Btn kind="line" title="Cancel" style={{ flex: 1, minHeight: 44 }} onPress={() => setAsk(a.id)} />
              </View>
            )}
          </Card>
        );
      })}
      <Card style={[st.row, { backgroundColor: C.pale, boxShadow: undefined, alignItems: 'flex-start' }]}>
        <Icon name="doc" size={20} color={C.navy} />
        <T size={13} color={C.muted} style={{ flex: 1 }}>The doctor opens your full checkup history before you meet. Their advice is saved to your health record for your next checkup.</T>
      </Card>
      <H2 title="Doctors" />
      <Card style={{ paddingVertical: 4 }}>
        {DOCTORS.map((d, i) => (
          <View key={d.id} style={[st.row, { paddingVertical: 12 }, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
            <View style={[st.center, { width: 40, height: 40, borderRadius: 20, backgroundColor: C.pale }]}><Icon name="steth" size={19} color={C.navy} /></View>
            <View style={{ flex: 1 }}><T w={600} size={14.5}>{d.title}</T><T size={12.5} color={C.muted}>{d.place} · {d.modes.join(', ')}</T></View>
          </View>
        ))}
      </Card>
      <T size={12} color={C.grey}>Sample doctors and slots. The medical centre’s calendar connects in the next phase.</T>
      {past.length > 0 && (
        <>
          <H2 title="Cancelled" />
          {past.map((a) => (
            <Pressable key={a.id} style={[st.row, { paddingVertical: 4 }]}>
              <Icon name="x" size={16} color={C.grey} />
              <T size={13.5} color={C.muted}>{doctor(a.doctorId).title} · {apptWhen(a)}</T>
            </Pressable>
          ))}
        </>
      )}
    </Screen>
  );
}
