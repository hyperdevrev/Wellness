import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { EMPLOYEE, LEAVE_POLICY, MANAGER } from '@/data/content';
import { dayOfMonth, daysText, HOLIDAYS, range, weekday, weekOf } from '@/data/dates';
import type { LeaveStatus } from '@/data/types';
import { api } from '@/services/api';
import { useStore } from '@/state/store';
import { Arrow, Avatar, Btn, Card, Row, Screen, st, T, Tag } from '@/ui/base';
import { Calendar, Result, Sheet } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';
import { form } from './leave';

/** The manager checks, changes if needed, then approves or rejects. */
export default function Request() {
  const { s, set } = useStore();
  const { toast, nudge, open } = useFeedback();
  const L = s.leave;
  const [sheet, setSheet] = useState<'dates' | 'policy' | 'reject' | null>(null);
  const [d, setD] = useState({ from: L?.from ?? '', to: L?.to ?? '' });
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<LeaveStatus | null>(null);
  if (!L) return <Redirect href="/home" />;
  const decided = L.status !== 'With manager';

  const save = () => {
    const changed = L.changed || d.from !== L.from || d.to !== L.to;
    set({ leave: { ...L, ...d, changed } });
    setSheet(null);
    if (changed) toast('Dates changed. Arjun will see this.');
  };
  const decide = async (status: LeaveStatus) => {
    if (status === 'Rejected' && !note.trim()) return;
    setSheet(null);
    setBusy(true);
    const leave = await api.decideLeave(L, status, note.trim());
    set((o) => ({ leave, read: { ...o.read, request: true, decision: false } }));
    setBusy(false);
    setResult(status);
    nudge({ title: `Your leave is ${status.toLowerCase()}`, text: `${range(leave.from, leave.to)}, by ${MANAGER.title}`, route: '/leave-status', role: 'employee' });
  };
  return (
    <Screen title="Leave request" eyebrow={decided ? 'Decision recorded' : 'Needs your decision'} footer={decided ? undefined : (
      <><Btn kind="white" title="Reject" disabled={busy} style={st.flex} onPress={() => setSheet('reject')} /><Btn title={busy ? 'Saving' : 'Approve'} disabled={busy} style={st.flex} onPress={() => decide('Approved')} /></>
    )}>
      <Card style={{ padding: 16, gap: 13 }}>
        <Row left={<Avatar photo={EMPLOYEE.photo} name={EMPLOYEE.name} size={58} />} title={EMPLOYEE.name} text={`${EMPLOYEE.role}, ${EMPLOYEE.area}`} right={decided ? <Tag text={L.status} kind={L.status === 'Approved' ? 'navy' : 'line'} /> : undefined} />
        <View style={[st.row, st.lineTop, { paddingTop: 13 }]}>
          <View style={st.flex}>
            <T size={13} color={C.muted}>{L.type} · {daysText(L.from, L.to)}</T>
            <T w={700} size={18}>{range(L.from, L.to)}</T>
            {L.changed && <View style={{ marginTop: 6 }}><Tag text="Changed by you" kind="amber" /></View>}
          </View>
          {!decided && <Btn small kind="white" title="Change" onPress={() => { setD({ from: L.from, to: L.to }); setSheet('dates'); }} />}
        </View>
        <T color="rgba(17,19,28,0.8)">“{L.reason}”</T>
      </Card>
      <Card>
        <T w={600} size={15} style={{ marginBottom: 10 }}>Press Shop that week</T>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {weekOf(L.from).map((x) => {
            const on = x >= L.from && x <= L.to;
            return (
              <View key={x} style={[st.center, { flex: 1, borderRadius: 14, paddingVertical: 9, backgroundColor: on ? C.navy : C.tint }]}>
                <T size={12.5} color={on ? C.white : C.ink}>{weekday(x)}</T><T w={700} size={17} color={on ? C.white : C.ink}>{dayOfMonth(x)}</T><T size={11.5} color={on ? C.white : C.muted}>{HOLIDAYS[x] ?? (on ? 'Arjun' : ' ')}</T>
              </View>
            );
          })}
        </View>
      </Card>
      <Card><Row icon="ok" title="Eligible for this leave" text="Sample result. Later, from the HR record." /></Card>
      <Card onPress={() => setSheet('policy')}><Row icon="doc" title="Leave policy" text="Casual leave for trainees" right={<Arrow />} /></Card>

      <Sheet open={sheet === 'dates'} onClose={() => setSheet(null)}>
        <View style={[st.row, { justifyContent: 'space-between' }]}><T accessibilityRole="header" w={700} size={21}>Change dates</T><Tag text={daysText(d.from, d.to)} kind="amber" /></View>
        <Calendar key={String(sheet)} from={d.from} to={d.to} min="2027-01-18" onChange={(from, to) => setD({ from, to })} />
        <T w={600} size={15}>{range(d.from, d.to)}</T>
        <View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="white" title="Cancel" style={st.flex} onPress={() => setSheet(null)} /><Btn kind="navy" title="Save dates" style={st.flex} onPress={save} /></View>
      </Sheet>
      <Sheet open={sheet === 'policy'} onClose={() => setSheet(null)}>
        <T accessibilityRole="header" w={700} size={21}>Leave policy</T><T size={15}>{LEAVE_POLICY}</T><T size={13} color={C.muted}>Sample text. The HR team will manage this content.</T>
        <Btn kind="navy" title="Close" onPress={() => setSheet(null)} />
      </Sheet>
      <Sheet open={sheet === 'reject'} onClose={() => setSheet(null)}>
        <T accessibilityRole="header" w={700} size={21}>Reject this leave?</T>
        <View><T w={600} style={{ marginBottom: 8 }}>Tell Arjun why</T><TextInput accessibilityLabel="Reason for rejecting" value={note} onChangeText={setNote} multiline maxLength={120} placeholder="For example: two people are already on leave" placeholderTextColor="rgba(17,19,28,0.45)" style={form.area} /></View>
        <View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="white" title="Cancel" style={st.flex} onPress={() => setSheet(null)} /><Btn kind="navy" title="Reject leave" disabled={!note.trim()} style={st.flex} onPress={() => decide('Rejected')} /></View>
      </Sheet>
      <Result open={!!result} good={result === 'Approved'} title={result === 'Approved' ? 'Leave approved' : 'Leave rejected'} text="Arjun has been told. The request is no longer pending.">
        <Btn title="Back to my team" onPress={() => { setResult(null); router.dismissTo('/home'); }} />
        <Btn kind="ghost" title="See it as Arjun" onPress={() => { setResult(null); open({ route: '/leave-status', role: 'employee' }); }} />
      </Result>
    </Screen>
  );
}
