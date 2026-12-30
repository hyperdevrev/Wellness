import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { MANAGER } from '@/data/content';
import { daysText, range } from '@/data/dates';
import { useStore } from '@/state/store';
import { Box, Btn, Card, Row, Screen, T, Tag } from '@/ui/base';
import { Hero } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

export default function LeaveStatusPage() {
  const L = useStore().s.leave;
  const { open } = useFeedback();
  if (!L) return <Redirect href="/leave" />;
  const decided = L.status !== 'With manager';
  const steps: [string, string, boolean][] = [
    ['Submitted', L.type, true],
    [`With ${MANAGER.title}`, decided ? 'Reviewed' : 'Waiting for his decision', true],
    [decided ? L.status : 'Decision', decided ? (L.note ? `“${L.note}”` : 'Recorded') : 'You will get a notification', decided],
  ];
  return (
    <Screen title="Leave request" eyebrow={L.type}>
      <Hero><Tag text={L.status} kind="amber" /><T w={700} size={25} color={C.white} style={{ marginTop: 10 }}>{range(L.from, L.to)}</T><T color={C.onNavy} style={{ marginTop: 4 }}>{daysText(L.from, L.to)}{L.changed ? ' · dates changed by your manager' : ''}</T></Hero>
      <Card style={{ padding: 18 }}>
        {steps.map(([a, b, on], i) => (
          <View key={a} style={{ flexDirection: 'row', gap: 14, paddingBottom: i < 2 ? 24 : 0 }}>
            {i < 2 && <View style={{ position: 'absolute', left: 14, top: 30, bottom: 0, width: 2, backgroundColor: steps[i + 1][2] ? C.navy : 'rgba(18,21,33,0.2)' }} />}
            <Box on={on} round />
            <View style={{ flex: 1 }}><T w={600} size={15}>{a}</T><T size={13} color={C.muted}>{b}</T></View>
          </View>
        ))}
      </Card>
      <Card><Row icon="chat" title="Reason" text={L.reason} /></Card>
      {decided ? <Btn kind="navy" title="Go to Home" onPress={() => router.dismissTo('/home')} /> : <Btn kind="navy" arrow title="See it as the manager" onPress={() => open({ route: '/request', role: 'manager' })} />}
    </Screen>
  );
}
