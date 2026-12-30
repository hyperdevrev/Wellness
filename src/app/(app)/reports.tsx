import { router } from 'expo-router';
import { checkups } from '@/data/care';
import { useStore } from '@/state/store';
import { Card, Icon, Screen, st, T } from '@/ui/base';
import { ReportCard } from '@/ui/report';
import { C } from '@/ui/theme';

/** Reports from the latest annual checkup. Earlier years are under History. */
export default function Reports() {
  const { s } = useStore();
  const years = checkups(s.reports);
  const cur = years[0];
  const pending = s.reports.filter((r) => r.status === 'pending');
  return (
    <Screen tabs eyebrow="Laboratory reports" title={cur ? `Annual checkup ${cur.year}` : 'My reports'}>
      {cur?.reports.map((r) => <ReportCard key={r.id} r={r} />)}
      {pending.map((r) => <ReportCard key={r.id} r={r} />)}
      {!cur && !pending.length && <Card><T center color={C.muted}>No reports yet.</T></Card>}
      {years.length > 1 && (
        <Card onPress={() => router.replace('/history')} label="Open history" style={[st.row, { backgroundColor: C.pale, boxShadow: undefined }]}>
          <Icon name="history" size={20} color={C.navy} />
          <T size={13.5} color={C.navy} w={600} style={{ flex: 1 }}>{years.length - 1} earlier checkup{years.length > 2 ? 's' : ''} in History</T>
          <Icon name="next" size={17} color={C.navy} />
        </Card>
      )}
    </Screen>
  );
}
