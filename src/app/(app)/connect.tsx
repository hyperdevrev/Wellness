import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { runDetailOnly } from '@/api/client';
import { SAMPLE_DETAIL_REQUEST } from '@/api/sample';
import { useStore } from '@/state/store';
import { Btn, Card, H2, Icon, Screen, Segments, st, T } from '@/ui/base';
import { C, FONT } from '@/ui/theme';

/** Shows the three API calls working, in sample or live mode, plus checks on the data that came back. */
export default function Connect() {
  const { s, setMode, setLive, run } = useStore();
  const [show, setShow] = useState(false);
  const [extra, setExtra] = useState('');
  const live = s.mode === 'live';
  const L = s.live;
  const field = (key: keyof typeof L | 'password', label: string, ph: string, opt?: { secure?: boolean; kb?: 'number-pad' | 'url' }) => (
    <View style={sx.field}>
      <T size={12} color={C.muted}>{label}</T>
      <View style={st.row}>
        <TextInput accessibilityLabel={label} value={key === 'password' ? s.password : L[key]} onChangeText={(t) => setLive({ [key]: t })} placeholder={ph} placeholderTextColor={C.grey}
          secureTextEntry={opt?.secure && !show} autoCapitalize="none" autoCorrect={false} keyboardType={opt?.kb ?? 'default'} style={[sx.input, { flex: 1 }]} />
        {opt?.secure && <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} hitSlop={8}><T w={600} size={13} color={C.teal}>{show ? 'Hide' : 'Show'}</T></Pressable>}
      </View>
    </View>
  );
  const tryDetail = async () => {
    setExtra('Calling Lab info details with the document request…');
    const r = await runDetailOnly({ ...L, password: s.password }, SAMPLE_DETAIL_REQUEST);
    setExtra(r.ok ? `Lab info details answered: ${r.reports.reduce((a, x) => a + x.params.length, 0)} results read.` : r.error ?? 'Failed');
  };
  return (
    <Screen tabs eyebrow="Pilot hospital integration" title="Hospital API"
      head={<Segments dark items={['Sample data', 'Live API']} value={live ? 1 : 0} onChange={(i) => setMode(i ? 'live' : 'sample')} />}>
      {!live ? (
        <Card style={{ gap: 8 }}>
          <T w={700} size={16}>Responses from the API document</T>
          <T color={C.muted}>The app replays the hospital’s published sample responses through the same calls and mapping it uses for the live API.</T>
        </Card>
      ) : (
        <Card style={{ gap: 10 }}>
          <T w={700} size={16}>Connect to the hospital system</T>
          {field('baseUrl', 'API address ({{API URL}})', 'https://…', { kb: 'url' })}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>{field('userName', 'API username', 'From the hospital')}</View>
            <View style={{ flex: 1 }}>{field('password', 'API password', 'Not saved', { secure: true })}</View>
          </View>
          {field('registrationNo', 'Patient registration no.', '1125027863', { kb: 'number-pad' })}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>{field('fromDate', 'From date', 'YYYY-MM-DD')}</View>
            <View style={{ flex: 1 }}>{field('toDate', 'To date', 'YYYY-MM-DD')}</View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>{field('encounterType', 'Encounter type', 'OP or IP')}</View>
            <View style={{ flex: 1 }}>{field('encounterId', 'Encounter ID', 'Optional')}</View>
          </View>
          <T size={12} color={C.muted}>The password stays in memory only. For production, the app should call an MSIL server, never the hospital directly.</T>
        </Card>
      )}
      <Btn icon={s.running ? undefined : 'play'} title={s.running ? 'Running…' : live ? 'Connect and fetch reports' : 'Run the sample calls'} disabled={s.running} onPress={() => run()} />
      {live && <Btn kind="line" title="Test details call only (document request)" onPress={tryDetail} disabled={s.running} />}
      {!!extra && <T size={13} color={C.muted}>{extra}</T>}
      {!!s.error && (
        <Card style={[st.row, { backgroundColor: C.redL, boxShadow: undefined, alignItems: 'flex-start' }]}>
          <Icon name="alert" size={20} color={C.red} /><T size={13.5} color={C.red} style={{ flex: 1 }}>{s.error}</T>
        </Card>
      )}
      {(s.log.length > 0 || s.running) && (
        <>
          <H2 title="Calls" />
          <Card style={{ paddingVertical: 4 }}>
            {s.log.map((l, i) => (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${l.step}, ${l.ok ? 'succeeded' : 'failed'}`} onPress={() => router.push({ pathname: '/log', params: { i: String(i) } })}
                style={[st.row, { paddingVertical: 12 }, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
                <View style={[st.center, { width: 30, height: 30, borderRadius: 15, backgroundColor: l.ok ? C.tealL : C.redL }]}><Icon name={l.ok ? 'ok' : 'x'} size={16} width={2.8} color={l.ok ? C.tealD : C.red} /></View>
                <View style={{ flex: 1 }}>
                  <T w={600} size={14.5}>{i + 1}. {l.step}</T>
                  <T size={12} color={C.muted} numberOfLines={1}>{l.method} {l.path}</T>
                  <T size={12} color={l.ok ? C.tealD : C.red}>{l.note}{l.ms ? ` · ${l.ms} ms` : ''}</T>
                </View>
                <Icon name="next" size={17} color={C.grey} />
              </Pressable>
            ))}
            {s.running && <View style={[st.row, { paddingVertical: 12 }]}><ActivityIndicator color={C.teal} /><T color={C.muted}>Waiting for the hospital…</T></View>}
          </Card>
        </>
      )}
      {s.checks.length > 0 && !s.running && (
        <>
          <H2 title="Data checks" />
          <Card style={{ paddingVertical: 4 }}>
            {s.checks.map((c, i) => (
              <View key={c.title} style={[st.row, { paddingVertical: 11, alignItems: 'flex-start' }, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
                <Icon name={c.ok === true ? 'ok' : c.ok === false ? 'alert' : 'doc'} size={18} width={2.4} color={c.ok === true ? C.tealD : c.ok === false ? C.amber : C.muted} />
                <View style={{ flex: 1 }}><T w={600} size={14}>{c.title}</T><T size={12.5} color={C.muted}>{c.text}</T></View>
              </View>
            ))}
          </Card>
          {s.reports.length > 0 && <Btn kind="navy" icon="doc" title={`Open ${s.reports.length} report${s.reports.length > 1 ? 's' : ''}`} onPress={() => router.replace('/reports')} />}
        </>
      )}
    </Screen>
  );
}
const sx = StyleSheet.create({
  field: { backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12, paddingVertical: 7 },
  input: { fontFamily: FONT[500], fontSize: 15, color: C.ink, paddingVertical: 2, paddingHorizontal: 0, minHeight: 26 },
});
