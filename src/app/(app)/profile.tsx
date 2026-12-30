import { router } from 'expo-router';
import { View } from 'react-native';
import { EMPLOYEE, MANAGER } from '@/data/content';
import { STEPS } from '@/data/rules';
import { api } from '@/services/api';
import { useStore } from '@/state/store';
import { Arrow, Avatar, Card, Row, Screen, st, T } from '@/ui/base';
import { C } from '@/ui/theme';

export default function Profile() {
  const { s, set, reset } = useStore();
  const mgr = s.role === 'manager';
  const me = mgr ? MANAGER : EMPLOYEE;
  return (
    <Screen title="My profile" eyebrow={mgr ? 'Manager' : 'Employee'}>
      <View style={{ backgroundColor: C.navy, borderRadius: 24, padding: 20, gap: 18 }}>
        <View style={[st.row, { gap: 16 }]}><Avatar photo={me.photo} name={me.name} size={74} ring={C.amber} /><View style={st.flex}><T w={700} size={20} color={C.white}>{me.title}</T><T size={13.5} color={C.onNavy}>{me.role}</T></View></View>
        <View style={{ flexDirection: 'row', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.08)' }}>
          {[['Area', me.area], ['Location', me.plant], mgr ? ['Team', `${api.team.total} people`] : ['Joining', '7 Jan 2027']].map(([k, v]) => <View key={k} style={{ flex: 1, padding: 11 }}><T size={12.5} color={C.onNavy}>{k}</T><T w={600} size={13.5} color={C.white}>{v}</T></View>)}
        </View>
      </View>
      {mgr ? <Card onPress={() => router.push('/team')}><Row icon="people" title="My team" text="Attendance, compliance and certifications" right={<Arrow />} /></Card> : (
        <>
          <Card onPress={() => router.push('/roadmap')}><Row icon="pin" title="My roadmap" text={`${STEPS.filter((x) => s.done[x]).length} of 5 done`} right={<Arrow />} /></Card>
          <Card onPress={() => router.push('/offer')}><Row icon="doc" title="Offer letter" text={s.done.offer ? 'Signed on 17 Dec 2026' : 'Ready to sign'} right={<Arrow />} /></Card>
        </>
      )}
      <Card onPress={() => set({ signedIn: false })}><Row icon="out" title="Sign out" text="Your progress stays on this phone" right={<Arrow />} /></Card>
      <Card onPress={reset}><Row icon="flip" title="Restart the demo" text="Clears the signature, steps and leave request" right={<Arrow />} /></Card>
    </Screen>
  );
}
