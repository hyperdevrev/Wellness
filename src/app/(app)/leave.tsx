import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { EMPLOYEE, MANAGER } from '@/data/content';
import { daysText, range } from '@/data/dates';
import { api } from '@/services/api';
import { useStore } from '@/state/store';
import { Avatar, Btn, Card, Row, Screen, st, T, Tag, tap } from '@/ui/base';
import { Calendar, Result } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C, FONT } from '@/ui/theme';

/** Sample "today" for the POC is Friday 15 January 2027. */
const FIRST = '2027-01-18';

export default function ApplyLeave() {
  const { set } = useStore();
  const { toast, nudge, open } = useFeedback();
  const [type, setType] = useState('Casual leave');
  const [d, setD] = useState({ from: '2027-01-28', to: '2027-01-29' });
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    if (!reason.trim()) return toast('Add a reason so your manager can decide');
    setBusy(true);
    const leave = await api.submitLeave({ type, ...d, reason: reason.trim() });
    set((s) => ({ leave, read: { ...s.read, request: false, decision: false } }));
    setBusy(false);
    setSent(true);
    nudge({ title: `Leave request from ${EMPLOYEE.name}`, text: `${range(d.from, d.to)}, ${daysText(d.from, d.to)}. Needs your decision.`, route: '/request', role: 'manager' });
  };
  return (
    <Screen title="Apply for leave" eyebrow="Time and leave" footer={<Btn title={busy ? 'Sending' : `Submit ${daysText(d.from, d.to)}`} disabled={busy} style={st.flex} onPress={submit} />}>
      <Card>
        <T w={600} style={{ marginBottom: 8 }}>Leave type</T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['Casual leave', 'Sick leave'].map((x) => (
            <Pressable key={x} accessibilityRole="radio" accessibilityState={{ checked: type === x }} onPress={() => { tap(); setType(x); }} style={[st.center, { flex: 1, height: 46, borderRadius: 23, borderWidth: type === x ? 2 : 1, borderColor: type === x ? C.navy : C.line }]}>
              <T w={type === x ? 700 : 600} color={type === x ? C.navy : C.ink}>{x}</T>
            </Pressable>
          ))}
        </View>
      </Card>
      <Card>
        <Calendar from={d.from} to={d.to} min={FIRST} onChange={(from, to) => setD({ from, to })} />
        <View style={[st.row, { justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12, marginTop: 10 }]}><T w={600} style={{ flexShrink: 1 }}>{range(d.from, d.to)}</T><Tag text={daysText(d.from, d.to)} kind="amber" /></View>
      </Card>
      <Card>
        <T w={600} style={{ marginBottom: 8 }}>Reason</T>
        <TextInput accessibilityLabel="Reason" value={reason} onChangeText={setReason} multiline maxLength={120} placeholder="For example: family function at home" placeholderTextColor="rgba(17,19,28,0.45)" style={form.area} />
      </Card>
      <Card><Row left={<Avatar photo={MANAGER.photo} name={MANAGER.name} />} title={MANAGER.title} text="Approves your leave" /></Card>
      <Result open={sent} title="Request sent" text={`${daysText(d.from, d.to)}, ${range(d.from, d.to)}. ${MANAGER.title} has been notified.`}>
        <Btn title="Open the manager’s view" onPress={() => { setSent(false); open({ route: '/request', role: 'manager' }); }} />
        <Btn kind="ghost" title="Track my request" onPress={() => { setSent(false); router.replace('/leave-status'); }} />
      </Result>
    </Screen>
  );
}
export const form = StyleSheet.create({
  area: { fontFamily: FONT[400], fontSize: 15, color: C.ink, minHeight: 72, textAlignVertical: 'top', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, backgroundColor: '#FFFFFF' },
});
