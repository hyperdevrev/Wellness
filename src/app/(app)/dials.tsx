import { useState } from 'react';
import { Linking, View } from 'react-native';
import { DIALS } from '@/data/content';
import { Card, Chip, Pills, RoundBtn, Screen, st, T } from '@/ui/base';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

export default function Dials() {
  const { toast } = useFeedback();
  const [i, setI] = useState(0);
  const d = DIALS[i];
  const call = (n: string) => Linking.openURL(`tel:${n.replace(/\s/g, '')}`).catch(() => toast('This device cannot make calls'));
  return (
    <Screen title="Quick dials" eyebrow="By plant, sample numbers">
      <Pills items={DIALS.map((x) => x.title)} value={i} onChange={setI} />
      {d.plants.map(([plant, numbers]) => (
        <Card key={plant} style={{ gap: 10 }}>
          <View style={st.row}><Chip icon={d.icon} /><T w={600} size={15}>{plant}</T></View>
          {numbers.map((n) => <View key={n} style={[st.row, st.lineTop, { paddingTop: 10, paddingLeft: 56 }]}><T w={500} size={15.5} color={C.ink} style={st.flex}>{n}</T><RoundBtn icon="dial" label={`Call ${d.title}, ${plant}, ${n}`} onPress={() => call(n)} /></View>)}
        </Card>
      ))}
    </Screen>
  );
}
