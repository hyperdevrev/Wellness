import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { HR_PARTNER, MANAGER, TEAM_PEOPLE } from '@/data/content';
import { Avatar, Card, Icon, Row, Screen, st, T } from '@/ui/base';
import { C, FONT } from '@/ui/theme';

const ALL = [
  { name: MANAGER.name, role: 'Manager, Press Shop', photo: MANAGER.photo },
  { name: HR_PARTNER.name.replace('Ms. ', ''), role: 'HR partner', photo: HR_PARTNER.photo },
  ...TEAM_PEOPLE.map((p) => ({ name: p.name, role: `${p.role}, Press Shop`, photo: p.photo })),
].sort((a, b) => a.name.localeCompare(b.name));

export default function People() {
  const [q, setQ] = useState('');
  const found = ALL.filter((p) => `${p.name} ${p.role}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Screen title="People" eyebrow="Press Shop, sample names" headerExtra={(
      <View style={[st.row, { gap: 8, height: 46, borderRadius: 14, paddingHorizontal: 12, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)' }]}>
        <Icon name="search" size={19} color={C.white} />
        <TextInput accessibilityLabel="Search people" value={q} onChangeText={setQ} placeholder="Search name or role" placeholderTextColor="rgba(255,255,255,0.75)" autoCorrect={false} style={{ flex: 1, height: 44, color: C.white, fontFamily: FONT[400], fontSize: 15, paddingVertical: 0 }} />
      </View>
    )}>
      {found.map((p) => <Card key={p.name}><Row left={<Avatar photo={p.photo} name={p.name} />} title={p.name} text={p.role} /></Card>)}
      {!found.length && <Card style={{ paddingVertical: 28 }}><T center color={C.muted}>No one found for “{q}”.</T></Card>}
    </Screen>
  );
}
