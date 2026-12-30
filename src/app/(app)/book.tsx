import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { counts, showDate } from '@/api/normalize';
import { apptWhen, dayLabel, DOCTORS, doctor, nextDays, slots } from '@/data/care';
import { useStore } from '@/state/store';
import { Btn, Card, Icon, Screen, Segments, st, T } from '@/ui/base';
import { titleCase } from '@/ui/report';
import { C, FONT } from '@/ui/theme';

/** Book (or reschedule) a consultation with an MSIL medical centre doctor about a report. */
export default function Book() {
  const { r: rid, a: aid } = useLocalSearchParams<{ r?: string; a?: string }>();
  const { s, report, book, cancel } = useStore();
  const old = s.appts.find((x) => x.id === aid);
  const r = report(rid ?? old?.reportId ?? '');
  const c = r ? counts(r) : null;
  const days = useMemo(() => nextDays(6), []);
  const [doc, setDoc] = useState(old?.doctorId ?? DOCTORS[0].id);
  const [mode, setMode] = useState(old?.mode ?? 'In person');
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState('');
  const [share, setShare] = useState(old?.share ?? false);
  const [reason, setReason] = useState(old?.reason ?? (c ? `Review of my ${r?.orderedAt?.getFullYear() ?? ''} checkup: ${c.out} results out of range` : 'Review of my annual checkup'));
  const [done, setDone] = useState('');
  const d = doctor(doc);
  const modes = d.modes as string[];
  const m = modes.includes(mode) ? mode : modes[0];
  const free = slots(doc, day, s.appts.filter((x) => x.id !== aid));

  const confirm = () => {
    if (old) cancel(old.id);
    const a = book({ doctorId: doc, mode: m, date: day, time, reportId: r?.id ?? '', share: !!r && share, reason: reason.trim() });
    setDone(apptWhen(a));
  };
  return (
    <Screen back eyebrow="MSIL medical centre" title={old ? 'Reschedule consultation' : 'Book a consultation'} scrollKey={doc}
      footer={<Btn title={time ? `Confirm ${apptWhen({ date: day, time })}` : 'Choose a time'} disabled={!time} style={{ flex: 1 }} onPress={confirm} />}>
      {r && c && (
        <Card style={[st.row, { backgroundColor: C.pale, boxShadow: undefined }]}>
          <Icon name="doc" size={20} color={C.navy} />
          <View style={{ flex: 1 }}><T w={600} size={14}>{titleCase(r.serviceName)}</T><T size={12.5} color={C.muted}>{showDate(r.orderedAt)} · {c.out} of {c.total} out of range</T></View>
        </Card>
      )}
      <T w={700} size={15}>Doctor</T>
      {DOCTORS.map((x) => {
        const on = x.id === doc;
        return (
          <Pressable key={x.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { setDoc(x.id); setTime(''); }}
            style={[sx.opt, on && { borderColor: C.teal, backgroundColor: '#F2FBF8' }]}>
            <View style={[sx.radio, on && { borderColor: C.teal }]}>{on && <View style={sx.dot} />}</View>
            <View style={{ flex: 1 }}><T w={600} size={14.5}>{x.title}</T><T size={12.5} color={C.muted}>{x.place} · {x.modes.join(', ')}</T></View>
          </Pressable>
        );
      })}
      <T w={700} size={15}>How</T>
      <Segments items={modes} value={modes.indexOf(m)} onChange={(i) => setMode(modes[i])} />
      <T w={700} size={15}>Day</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {days.map((x) => {
          const l = dayLabel(x), on = x === day;
          return (
            <Pressable key={x} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${l.dow} ${l.day} ${l.mon}`} onPress={() => { setDay(x); setTime(''); }}
              style={[st.center, sx.day, on && { backgroundColor: C.navy, borderColor: C.navy }]}>
              <T size={12} w={600} color={on ? C.onNavy : C.muted}>{l.dow}</T>
              <T size={19} w={800} color={on ? C.white : C.ink}>{l.day}</T>
              <T size={12} color={on ? C.onNavy : C.muted}>{l.mon}</T>
            </Pressable>
          );
        })}
      </ScrollView>
      <T w={700} size={15}>Time</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {free.map((x) => {
          const on = x.time === time;
          const [h, mm] = x.time.split(':').map(Number);
          return (
            <Pressable key={x.time} disabled={!x.free} accessibilityRole="button" accessibilityState={{ selected: on, disabled: !x.free }} onPress={() => setTime(x.time)}
              style={[st.center, sx.time, on && { backgroundColor: C.teal, borderColor: C.teal }, !x.free && { opacity: 0.4, backgroundColor: C.bg }]}>
              <T w={600} size={14} color={on ? C.white : x.free ? C.ink : C.grey} style={!x.free ? { textDecorationLine: 'line-through' } : undefined}>{`${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`}</T>
            </Pressable>
          );
        })}
      </View>
      <T w={700} size={15}>Reason</T>
      <TextInput accessibilityLabel="Reason for the consultation" value={reason} onChangeText={setReason} multiline maxLength={160} style={sx.area} />
      {r && (
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: share }} onPress={() => setShare(!share)} style={[st.row, { alignItems: 'flex-start', minHeight: 44 }]}>
          <View style={[sx.box, share && { backgroundColor: C.teal, borderColor: C.teal }]}>{share && <Icon name="ok" size={15} width={3} color={C.white} />}</View>
          <View style={{ flex: 1 }}>
            <T w={600}>Share this report with the doctor</T>
            <T size={12.5} color={C.muted}>The doctor can read it before you meet. Your consent is recorded and you can withdraw it.</T>
          </View>
        </Pressable>
      )}
      <Modal visible={!!done} transparent animationType="fade" onRequestClose={() => router.back()}>
        <View style={[st.center, { flex: 1, backgroundColor: 'rgba(12,18,80,0.6)', padding: 24 }]}>
          <View style={{ backgroundColor: C.white, borderRadius: 24, padding: 24, gap: 10, alignSelf: 'stretch', alignItems: 'center' }}>
            <View style={[st.center, { width: 70, height: 70, borderRadius: 35, backgroundColor: C.tealL }]}><Icon name="ok" size={34} width={3} color={C.tealD} /></View>
            <T w={800} size={21}>Consultation booked</T>
            <T center color={C.muted}>{d.title} · {m === 'Video call' ? 'Video call' : d.place}</T>
            <T w={700} size={16} color={C.navy}>{done}</T>
            {r && <T center size={13} color={C.muted}>{share ? 'Your report is shared with the doctor.' : 'Your report is not shared. You can show it during the visit.'}</T>}
            <Btn title="Done" style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => { setDone(''); router.replace('/consult'); }} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
const sx = StyleSheet.create({
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.white },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.grey, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.teal },
  day: { width: 62, height: 78, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  time: { width: '31.5%', height: 46, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  area: { fontFamily: FONT[400], fontSize: 15, color: C.ink, minHeight: 70, textAlignVertical: 'top', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, backgroundColor: C.white },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: C.grey, alignItems: 'center', justifyContent: 'center', marginTop: 1, backgroundColor: C.white },
});
