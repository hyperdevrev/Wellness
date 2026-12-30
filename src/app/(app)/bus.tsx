import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { BUS, INDUCTION } from '@/data/content';
import { useStore } from '@/state/store';
import { Btn, Card, Heading, Icon, List, Row, Screen, st, T, tap } from '@/ui/base';
import { Drive } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

export default function Bus() {
  const p = useLocalSearchParams<{ tab?: string }>();
  const { s, set, finish } = useStore();
  const { toast } = useFeedback();
  const [tab, setTab] = useState(p.tab === '1' ? 1 : 0);
  const [day, setDay] = useState(0);
  const [w, setW] = useState(0);
  const d = INDUCTION[day];
  const save = () => { finish('bus'); toast('Schedule saved'); router.dismissTo('/home'); };
  return (
    <Screen title="Bus and induction" eyebrow="First day: Thu 7 Jan" tabs={['Hotel bus', 'Induction']} tab={tab} onTab={setTab} scrollKey={tab}
      footer={s.done.bus ? undefined : tab === 0 ? <Btn title="See induction schedule" arrow style={st.flex} onPress={() => setTab(1)} /> : <Btn title="Save this schedule" style={st.flex} onPress={save} />}>
      {tab === 0 ? (
        <>
          <Card style={{ padding: 18 }}>
            <View style={[st.row, { justifyContent: 'space-between' }]}>
              <View><T w={700} size={23}>HOTEL</T><T size={13} color={C.muted}>Main lobby</T></View>
              <View style={{ alignItems: 'flex-end' }}><T w={700} size={23}>PLANT A</T><T size={13} color={C.muted}>Gate 2</T></View>
            </View>
            <View style={{ height: 34, marginVertical: 14, justifyContent: 'center' }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{Array.from({ length: 24 }, (_, i) => <View key={i} style={{ width: 7, height: 2, backgroundColor: C.navy }} />)}</View>
              {w > 0 && <Drive width={w - 38} style={[st.center, { position: 'absolute', left: 0, width: 38, height: 34, borderRadius: 11, backgroundColor: C.navy, borderWidth: 3, borderColor: C.white }]}><Icon name="bus" size={18} color={C.white} /></Drive>}
            </View>
            <View style={[st.row, { justifyContent: 'space-between', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 13 }]}>
              <View><T size={13} color={C.muted}>Leaves</T><T w={700} size={29} color={C.navy}>7:15 AM</T></View>
              <View style={{ alignItems: 'flex-end' }}><T size={13} color={C.muted}>Reaches</T><T w={700} size={20}>7:40 AM</T></View>
            </View>
          </Card>
          <Card><Row icon="bell" title="Remind me 15 minutes before" text="At 7:00 AM on working days" right={<Switch accessibilityLabel="Remind me 15 minutes before" value={s.busReminder} onValueChange={(v) => { tap(); set({ busReminder: v }); }} trackColor={{ true: C.navy, false: 'rgba(17,19,28,0.25)' }} thumbColor={C.white} />} /></Card>
          <Heading title="All timings" />
          <List>{BUS.timings.map(([a, b, t]) => <Row key={a} title={a} text={b} right={<T w={700} size={15}>{t}</T>} />)}</List>
        </>
      ) : (
        <>
          <View style={[st.row, { gap: 10 }]}>
            {INDUCTION.map((x, i) => (
              <Pressable key={x.date} accessibilityRole="button" accessibilityLabel={`${x.day} ${x.date} January`} accessibilityState={{ selected: i === day }} onPress={() => { tap(); setDay(i); }} style={[st.center, { width: 62, height: 70, borderRadius: 16, backgroundColor: i === day ? C.amber : C.white, borderWidth: 1, borderColor: i === day ? C.amber : C.line }]}>
                <T size={12.5} w={500}>{x.day}</T><T w={700} size={19}>{x.date}</T><T size={12.5} w={500}>Jan</T>
              </Pressable>
            ))}
            <View style={[st.flex, { marginLeft: 4 }]}><T w={600} size={15}>{d.title}</T><T size={13} color={C.muted}>{d.hours}</T></View>
          </View>
          <View style={{ gap: 12 }}>
            <View style={{ position: 'absolute', left: 59, top: 20, bottom: 20, width: 2, backgroundColor: 'rgba(18,21,33,0.25)' }} />
            {d.sessions.map(([time, title, place, icon], i) => (
              <View key={time} style={[st.row, { gap: 10 }]}>
                <T w={700} size={13.5} style={{ width: 44, textAlign: 'right' }}>{time}</T>
                <View style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 3, borderColor: i ? C.navy : C.amber, backgroundColor: i ? C.grey : C.amber }} />
                <Card style={[st.flex, { paddingVertical: 11 }]}><Row icon={icon} title={title} text={place} /></Card>
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
