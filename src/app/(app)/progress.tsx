import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { STEP_INFO } from '@/data/content';
import { nextStep, STEPS } from '@/data/rules';
import { useStore } from '@/state/store';
import { Arrow, Box, Btn, Card, List, Row, Screen, st, T, Tag, tap } from '@/ui/base';
import { Result, Ring } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

export default function Progress() {
  const { s, set, finish } = useStore();
  const { toast, nudge } = useFeedback();
  const [ok, setOk] = useState(false);
  const n = STEPS.filter((x) => s.done[x]).length;
  const next = nextStep(s.done);

  const induction = () => {
    if (!s.done.induction && n < 4) return toast('Complete the earlier steps first');
    finish('induction', !s.done.induction);
    if (!s.done.induction) setOk(true);
  };
  /** Sample data moves to Friday 15 January. In production the date and attendance data decide this. */
  const friday = () => {
    setOk(false);
    set({ firstFriday: true });
    router.dismissTo('/home');
    setTimeout(() => nudge({ title: '9 h 30 min left this week', text: 'Complete 49 hours. Stay until 6:15 PM today.', route: '/week', role: 'employee' }), 1200);
  };
  return (
    <Screen title="My progress" eyebrow="Onboarding">
      <View style={[st.row, { gap: 20, backgroundColor: C.navy, borderRadius: 24, padding: 20 }]}>
        <Ring size={128} stroke={13} parts={[{ value: n / 5, color: C.amber }]}><T w={700} size={29} color={C.white}>{n * 20}%</T></Ring>
        <View style={st.flex}>
          <T w={700} size={20} color={C.white}>{next ? `${n} of 5 done` : 'All done, Arjun'}</T>
          <T size={13.5} color={C.onNavy} style={{ marginTop: 5 }}>{next ? STEP_INFO[next].hint : 'Welcome to the Press Shop team.'}</T>
        </View>
      </View>
      <List>
        {STEPS.map((id) => {
          const done = s.done[id];
          const last = id === 'induction';
          return (
            <Pressable key={id} accessibilityRole={last ? 'checkbox' : 'button'} accessibilityState={last ? { checked: done } : undefined} onPress={() => { tap(); if (last) induction(); else router.push(STEP_INFO[id].route); }}>
              <Row left={<Box on={done} />} title={STEP_INFO[id].listTitle} text={last && !done ? 'Tap when you have attended both days' : STEP_INFO[id].listText} right={done ? <Tag text="Done" kind="line" /> : last ? undefined : <Arrow />} />
            </Pressable>
          );
        })}
      </List>
      {!next && !s.firstFriday && <Btn title="Go to my first Friday" arrow onPress={friday} />}
      <Card><Row icon="laptop" title="Same progress on the desktop website" text="Planned: sign in with the same ID to continue there." /></Card>
      <Result open={ok} title="Onboarding complete" text="You have finished all 5 steps. Welcome to the Press Shop team.">
        <Btn title="Go to my first Friday" onPress={friday} />
        <Btn kind="ghost" title="View my progress" onPress={() => setOk(false)} />
      </Result>
    </Screen>
  );
}
