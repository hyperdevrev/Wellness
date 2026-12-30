import { Redirect, useLocalSearchParams } from 'expo-router';
import { Platform, ScrollView, View } from 'react-native';
import { useStore } from '@/state/store';
import { Card, Screen, st, T } from '@/ui/base';
import { C } from '@/ui/theme';

const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const MAX = 12000;

export default function Log() {
  const { i } = useLocalSearchParams<{ i: string }>();
  const { s } = useStore();
  const l = s.log[Number(i)];
  if (!l) return <Redirect href="/connect" />;
  const block = (title: string, v: unknown) => {
    const text = typeof v === 'string' ? v : JSON.stringify(v, null, 2);
    return (
      <>
        <T w={700} size={14}>{title}</T>
        <Card style={{ backgroundColor: C.navyD, padding: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <T selectable size={11.5} color="#CFE7FF" style={{ fontFamily: mono, lineHeight: 17 }}>{text.length > MAX ? `${text.slice(0, MAX)}\n… ${text.length - MAX} more characters` : text}</T>
          </ScrollView>
        </Card>
      </>
    );
  };
  return (
    <Screen back eyebrow={`${l.method} · ${l.note}`} title={l.step}>
      <Card style={{ gap: 4 }}>
        <T size={12} color={C.muted}>Endpoint</T>
        <T selectable w={600} size={13} style={{ fontFamily: mono }}>{l.path}</T>
        <View style={[st.row, { marginTop: 6 }]}><T size={12.5} color={l.ok ? C.tealD : C.red}>{l.ok ? 'Succeeded' : 'Failed'}{l.ms ? ` in ${l.ms} ms` : ''}</T></View>
      </Card>
      {l.body !== undefined && block('Request body', l.body)}
      {l.response !== undefined ? block('Response', l.response) : <Card><T color={C.muted}>No response received.</T></Card>}
    </Screen>
  );
}
