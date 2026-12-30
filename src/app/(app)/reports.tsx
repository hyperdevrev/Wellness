import { useState } from 'react';
import { useStore } from '@/state/store';
import { Card, Screen, Segments, T } from '@/ui/base';
import { ReportCard } from '@/ui/report';
import { C } from '@/ui/theme';

export default function Reports() {
  const { s } = useStore();
  const [f, setF] = useState(0);
  const ready = s.reports.filter((r) => r.status === 'ready').length;
  const list = s.reports.filter((r) => f === 0 || (f === 1 ? r.status === 'ready' : r.status === 'pending'));
  return (
    <Screen tabs eyebrow="Annual health checkup" title="My reports" scrollKey={f}
      head={<Segments dark items={[`All ${s.reports.length}`, `Ready ${ready}`, `Awaiting ${s.reports.length - ready}`]} value={f} onChange={setF} />}>
      {list.map((r) => <ReportCard key={r.id} r={r} />)}
      {!list.length && <Card><T center color={C.muted}>Nothing here yet.</T></Card>}
    </Screen>
  );
}
