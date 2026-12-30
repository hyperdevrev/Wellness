import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { EMPLOYEE, MANAGER } from '@/data/content';
import { daysText, range } from '@/data/dates';
import { SERVICES } from '@/data/modules';
import { api } from '@/services/api';
import { useStore } from '@/state/store';
import { Avatar, Btn, Card, Chip, Heading, Icon, Row, st, T, Tag } from '@/ui/base';
import { Ring, Tiles } from '@/ui/blocks';
import { C } from '@/ui/theme';
import { HomeFrame } from './HomeFrame';
import type { IconName } from '@/ui/icons';

const BLUE = '#8AA8FF';

export function ManagerHome() {
  const { s } = useStore();
  const L = s.leave;
  const t = api.team;
  const review = () => router.push('/request');
  return (
    <HomeFrame manager name={MANAGER.title} header={(
      <Pressable accessibilityRole="button" accessibilityLabel={`Open my team. ${t.present} of ${t.total} present`} onPress={() => router.push('/team')} style={[st.row, { gap: 20 }]}>
        <Ring size={112} stroke={12} parts={[{ value: t.present / t.total, color: C.amber }, { value: t.home / t.total, color: C.white }, { value: t.leave / t.total, color: BLUE }]}>
          <T w={700} size={30} color={C.white}>{t.present}</T>
          <T size={12.5} color={C.onNavy}>of {t.total}</T>
        </Ring>
        <View style={[st.flex, { gap: 6 }]}>
          <T w={700} size={16} color={C.white}>Press Shop team today</T>
          {([['Present', t.present, C.amber], ['Working from home', t.home, C.white], ['On leave', t.leave, BLUE]] as const).map(([k, n, c]) => (
            <View key={k} style={[st.row, { gap: 8 }]}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c }} />
              <T size={13.5} color={C.white} style={{ flex: 1 }}>{k}</T>
              <T w={700} size={13.5} color={C.white}>{n}</T>
            </View>
          ))}
        </View>
      </Pressable>
    )}>
      <Heading title="Needs your decision" />
      {L?.status === 'With manager' ? (
        <Card onPress={review} label="Review leave request from Arjun Mehta" style={{ borderTopWidth: 2, borderTopColor: C.amber, gap: 12 }}>
          <Row left={<Avatar photo={EMPLOYEE.photo} name={EMPLOYEE.name} />} title={EMPLOYEE.name} text={`${L.type} · ${daysText(L.from, L.to)}`} right={<Tag text="New" kind="amber" />} />
          <View style={st.row}>
            <View style={[st.row, st.flex, { gap: 7 }]}><Icon name="cal" size={17} /><T w={600} style={{ flexShrink: 1 }}>{range(L.from, L.to)}</T></View>
            <Btn small kind="navy" title="Review" onPress={review} />
          </View>
        </Card>
      ) : (
        <Card><Row icon="ok" title="No new requests from your team" text={L ? `Arjun Mehta’s leave is ${L.status.toLowerCase()}.` : 'Leave requests will appear here first.'} /></Card>
      )}
      <Heading title="Compliance and certifications" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pending icon="shield" left={t.compliancePending} total={t.total} text="Compliance activities pending" onPress={() => router.push('/team?tab=1')} />
        <Pending icon="cert" left={t.certificatesPending} total={t.total} text="Certifications pending" onPress={() => router.push('/team?tab=2')} />
      </View>
      <Heading title="Team actions" action="All services" icon="grid" onPress={() => router.push('/services')} />
      <Tiles items={SERVICES.filter((x) => ['team', 'dials', 'people'].includes(x.id))} />
    </HomeFrame>
  );
}

function Pending({ icon, left, total, text, onPress }: { icon: IconName; left: number; total: number; text: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} label={`${left} ${text}`} style={{ flex: 1, gap: 8 }}>
      <View style={[st.row, { justifyContent: 'space-between' }]}><Chip icon={icon} /><T w={700} size={34} color={C.navy}>{left}</T></View>
      <T w={600} size={13.5} style={{ minHeight: 38 }}>{text}</T>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(18,21,33,0.14)', overflow: 'hidden' }}><View style={{ height: 6, width: `${((total - left) / total) * 100}%`, backgroundColor: C.navy }} /></View>
      <T size={12.5} color={C.muted}>{total - left} of {total} complete</T>
    </Card>
  );
}
