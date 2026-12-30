import { router } from 'expo-router';
import { View } from 'react-native';
import { useInbox } from '@/state/inbox';
import { useStore } from '@/state/store';
import { Arrow, Card, Row, Screen } from '@/ui/base';
import { C } from '@/ui/theme';

export default function Inbox() {
  const notes = useInbox();
  const { s, set } = useStore();
  return (
    <Screen title="Notifications" eyebrow={s.role === 'manager' ? 'Manager' : 'All in one place'}>
      {notes.map((n) => (
        <Card key={n.id} label={`${n.title}. ${n.text}${n.isNew ? '. New' : ''}`} onPress={() => { set((o) => ({ read: { ...o.read, [n.id]: true } })); router.push(n.route); }}>
          <Row icon={n.icon} amber={n.isNew} title={n.title} text={n.text} right={n.isNew ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.navy }} /> : <Arrow />} />
        </Card>
      ))}
    </Screen>
  );
}
