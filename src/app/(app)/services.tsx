import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { servicesFor, type Service } from '@/data/modules';
import { useStore } from '@/state/store';
import { Card, Heading, Icon, Screen, st, T } from '@/ui/base';
import { Tiles } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C, FONT } from '@/ui/theme';

/** Everything in one place. The list comes from src/data/modules.ts. */
export default function Services() {
  const { s } = useStore();
  const { toast } = useFeedback();
  const [q, setQ] = useState('');
  const all = servicesFor(s.role);
  const found = all.filter((x) => `${x.label} ${x.group}`.toLowerCase().includes(q.trim().toLowerCase()));
  const groups = found.reduce<Record<string, Service[]>>((a, x) => ({ ...a, [x.group]: [...(a[x.group] ?? []), x] }), {});
  return (
    <Screen title="All services" eyebrow={`${all.filter((x) => x.route).length} ready, ${all.filter((x) => !x.route).length} coming next`} headerExtra={(
      <View style={[st.row, { gap: 8, height: 46, borderRadius: 14, paddingHorizontal: 12, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)' }]}>
        <Icon name="search" size={19} color={C.white} />
        <TextInput accessibilityLabel="Search services" value={q} onChangeText={setQ} placeholder="Search services" placeholderTextColor="rgba(255,255,255,0.75)" autoCorrect={false} style={{ flex: 1, height: 44, color: C.white, fontFamily: FONT[400], fontSize: 15, paddingVertical: 0 }} />
      </View>
    )}>
      {Object.entries(groups).map(([g, items]) => <View key={g} style={{ gap: 8 }}><Heading title={g} /><Tiles items={items} onSoon={(x) => toast(`${x.label} is coming next`)} /></View>)}
      {!found.length && <Card style={{ alignItems: 'center', paddingVertical: 28 }}><T w={600} size={15} center>No service called “{q}”</T><T color={C.muted} center>Try a shorter word, such as leave or bus.</T></Card>}
    </Screen>
  );
}
