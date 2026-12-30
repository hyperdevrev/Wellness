import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { TEAM_PEOPLE } from '@/data/content';
import { api } from '@/services/api';
import { useStore } from '@/state/store';
import { Avatar, Btn, Card, Pills, Row, Screen, st, T, Tag } from '@/ui/base';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

export default function Team() {
  const p = useLocalSearchParams<{ tab?: string }>();
  const { s, set } = useStore();
  const { toast } = useFeedback();
  const [tab, setTab] = useState(Number(p.tab ?? 0));
  const [f, setF] = useState(0);
  const t = api.team;
  const at = [null, 'Present', 'Home', 'Leave'][f];
  const isC = tab === 1;
  const left = isC ? t.compliancePending : t.certificatesPending;
  const remind = (name: string) => { set((o) => ({ reminded: { ...o.reminded, [`${tab}:${name}`]: true } })); toast(`Reminder sent to ${name}`); };
  return (
    <Screen title="My team" eyebrow="Press Shop, Plant A" tabs={['Today', 'Compliance', 'Certificates']} tab={tab} onTab={setTab} scrollKey={tab}>
      {tab === 0 ? (
        <>
          <Pills items={[`All ${t.total}`, `Present ${t.present}`, `Home ${t.home}`, `Leave ${t.leave}`]} value={f} onChange={setF} />
          {TEAM_PEOPLE.filter((x) => !at || x.at === at).map((x) => <Card key={x.name}><Row left={<Avatar photo={x.photo} name={x.name} />} title={x.name} text={x.role} right={<Tag text={x.at} kind={x.at === 'Present' ? 'navy' : x.at === 'Home' ? 'amber' : 'line'} />} /></Card>)}
          <T size={13} center color={C.muted}>Sample names from a team of {t.total}</T>
        </>
      ) : (
        <>
          <View style={[st.row, { gap: 18, backgroundColor: C.navy, borderRadius: 24, padding: 20 }]}>
            <T w={700} size={50} color={C.white}>{left}</T>
            <View style={st.flex}><T w={700} size={17} color={C.white}>{isC ? 'compliance activities' : 'certifications'} pending</T><T size={13.5} color={C.onNavy}>{t.total - left} of {t.total} are complete</T></View>
          </View>
          {TEAM_PEOPLE.filter((x) => (isC ? x.compliance : x.certificate)).map((x) => {
            const done = s.reminded[`${tab}:${x.name}`];
            return <Card key={x.name}><Row left={<Avatar photo={x.photo} name={x.name} />} title={x.name} text={isC ? 'Fire safety refresher' : 'Press operation certificate'} right={<Btn small kind={done ? 'white' : 'navy'} title={done ? 'Sent' : 'Remind'} disabled={done} onPress={() => remind(x.name)} />} /></Card>;
          })}
        </>
      )}
    </Screen>
  );
}
