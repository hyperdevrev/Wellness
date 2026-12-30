import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { HR_PARTNER, STAY } from '@/data/content';
import { useStore } from '@/state/store';
import { Art, Avatar, Btn, Card, Facts, Heading, Icon, Row, RoundBtn, Screen, st } from '@/ui/base';
import { Drive, Hero } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

export default function Stay() {
  const { s, finish } = useStore();
  const { toast } = useFeedback();
  const [w, setW] = useState(0);
  return (
    <Screen title="Your stay" eyebrow="Wed 6 Jan to Sat 16 Jan" footer={s.done.stay ? undefined : <Btn title="Confirm my stay" style={st.flex} onPress={() => { finish('stay'); toast('Stay confirmed'); router.replace('/bus'); }} />}>
      <Hero art="stay" eyebrow="Company hotel" title={STAY.title} text={STAY.text} />
      <Card><Facts items={STAY.facts} /></Card>
      <Card style={{ padding: 10 }}>
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ borderRadius: 16, overflow: 'hidden' }} accessibilityLabel="Map from the hotel to Plant A">
          {w > 0 && <Art name="map" height={(w * 170) / 358} />}
          {w > 0 && (
            <Drive width={(w * 80) / 358} style={[st.center, { position: 'absolute', left: (w * 140) / 358 - 14, top: (w * 100) / 358 - 14, width: 28, height: 28, borderRadius: 14, backgroundColor: C.amber, borderWidth: 2.5, borderColor: C.white }]}>
              <Icon name="bus" size={14} />
            </Drive>
          )}
        </View>
        <View style={{ padding: 6, paddingTop: 12 }}>
          <Row title="25 minutes to Plant A" text="By the company bus, every working day" right={<Btn small kind="navy" title="Directions" onPress={() => toast('Directions open when the hotel address is added')} />} />
        </View>
      </Card>
      <Heading title="Need help?" />
      <Card><Row left={<Avatar photo={HR_PARTNER.photo} name={HR_PARTNER.name} />} title={HR_PARTNER.name} text={HR_PARTNER.role} right={<RoundBtn icon="dial" label={`Call ${HR_PARTNER.name}`} onPress={() => toast('Sample contact. No phone number added yet.')} />} /></Card>
    </Screen>
  );
}
