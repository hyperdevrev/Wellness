import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Fragment, useState } from 'react';
import { View } from 'react-native';
import { counts, showDate } from '@/api/normalize';
import { downloadReport } from '@/api/pdf';
import { useStore } from '@/state/store';
import { Btn, Card, Chip, Icon, Screen, Segments, st, T } from '@/ui/base';
import { ParamRow, titleCase } from '@/ui/report';
import { C } from '@/ui/theme';

export default function ReportScreen() {
  const { r: id } = useLocalSearchParams<{ r: string }>();
  const { s, report } = useStore();
  const r = report(id);
  const [tab, setTab] = useState(0);
  const [msg, setMsg] = useState('');
  if (!r) return <Redirect href="/reports" />;
  const c = counts(r);
  const pending = r.status === 'pending';
  const shown = r.params.filter((p) => tab === 1 || (p.flag !== 'normal' && p.flag !== 'text'));
  const sections = [...new Set(shown.map((p) => p.section))];
  const download = async () => {
    try { setMsg(await downloadReport(r, s.mode === 'live' ? s.live.registrationNo : 'Not in the document sample')); }
    catch (e) { setMsg(e instanceof Error ? e.message : 'Could not make the PDF'); }
  };
  return (
    <Screen back eyebrow={`${r.station} · Lab no. ${r.labNo}`} title={titleCase(r.serviceName)} scrollKey={tab}
      head={!pending ? (
        <View style={{ gap: 14 }}>
          <View style={[st.row, { gap: 0 }]}>
            {[['Ordered', showDate(r.orderedAt, true)], ['Entered', showDate(r.reportedAt, true)], ['Visit', r.source]].map(([k, v]) => (
              <View key={k} style={{ flex: k === 'Visit' ? 0.55 : 1 }}><T size={11.5} color={C.onNavy}>{k}</T><T w={600} size={13} color={C.white}>{v}</T></View>
            ))}
          </View>
          <Segments dark items={[`Out of range ${c.out}`, `All results ${c.total}`]} value={tab} onChange={setTab} />
        </View>
      ) : undefined}
      footer={!pending ? (
        <>
          <Btn kind="line" icon="down" title="PDF" onPress={download} style={{ flex: 0.42 }} />
          <Btn icon="cal" title="Consult a doctor" onPress={() => router.push({ pathname: '/book', params: { r: r.id } })} style={{ flex: 1 }} />
        </>
      ) : undefined}>
      {pending ? (
        <Card style={{ gap: 10, alignItems: 'center', paddingVertical: 28 }}>
          <View style={[st.center, { width: 64, height: 64, borderRadius: 32, backgroundColor: C.amberL }]}><Icon name="clock" size={30} color={C.amber} /></View>
          <T w={700} size={17}>{r.statusText}</T>
          <T center color={C.muted}>The hospital system shows this test as ordered on {showDate(r.orderedAt)}. Results appear here once they are released.</T>
        </Card>
      ) : (
        <>
          {r.demo && <Chip icon="alert" text="Demo data: a made-up earlier checkup, not from the hospital" />}
          <Card style={[st.row, { gap: 14 }]}>
            {[[c.total - c.out, 'In range', C.tealD], [c.out - c.critical, 'Out of range', C.rust], [c.critical, 'Critical', C.red]].map(([n, l, col]) => (
              <View key={String(l)} style={{ flex: 1, alignItems: 'center' }}><T w={800} size={24} color={String(col)}>{n}</T><T size={12} color={C.muted}>{l}</T></View>
            ))}
          </Card>
          {!shown.length && <Card><T center color={C.muted}>All results are within the reference range.</T></Card>}
          {sections.map((sec) => (
            <Fragment key={sec || 'main'}>
              {!!sec && <T w={700} size={13} color={C.muted} style={{ marginTop: 4, letterSpacing: 0.4 }}>{sec.toUpperCase()}</T>}
              <Card style={{ paddingVertical: 2 }}>
                {shown.filter((p) => p.section === sec).map((p, i) => <View key={p.key} style={i ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}><ParamRow p={p} report={r} /></View>)}
              </Card>
            </Fragment>
          ))}
          {!!msg && <T center size={13} color={C.muted}>{msg}</T>}
          <T size={12} color={C.grey}>{r.pdfUrl ? 'The hospital provided a PDF for this report.' : "The hospital API did not include a PDF (PDFURL is empty), so the download is made from these values."}</T>
        </>
      )}
    </Screen>
  );
}
