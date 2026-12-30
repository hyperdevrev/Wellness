import { View } from 'react-native';
import { EMPLOYEE, useStore } from '@/state/store';
import { Card, Icon, Screen, st, T } from '@/ui/base';
import { C } from '@/ui/theme';

export default function Profile() {
  const { s, signOut } = useStore();
  const row = (icon: 'family' | 'shield' | 'out', title: string, text: string, onPress?: () => void) => (
    <Card onPress={onPress} style={[st.row, { alignItems: 'flex-start' }]}>
      <View style={[st.center, { width: 40, height: 40, borderRadius: 12, backgroundColor: C.pale }]}><Icon name={icon} size={20} color={C.navy} /></View>
      <View style={{ flex: 1 }}><T w={600} size={15}>{title}</T><T size={13} color={C.muted}>{text}</T></View>
    </Card>
  );
  return (
    <Screen tabs eyebrow="Profile" title={EMPLOYEE.name}>
      <Card style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
        {[['Employee code', EMPLOYEE.code], ['Staff ID used', s.staffId || 'Not given'], ['Hospital registration no.', s.mode === 'live' ? s.live.registrationNo || 'Not set' : 'Not in sample'], ['Data source', s.mode === 'live' ? 'Live hospital API' : 'API document sample']].map(([a, b]) => (
          <View key={a} style={{ width: '50%', paddingRight: 8 }}><T size={12} color={C.muted}>{a}</T><T w={600} size={14.5}>{b}</T></View>
        ))}
      </Card>
      <T size={12} color={C.grey}>Name and employee code are the sample from the Employee Wellness journey map. The hospital API returns no patient name.</T>
      {row('family', 'Family members', 'Spouse reports are planned after the pilot.')}
      {row('shield', 'Your data', 'Reports are shown only to you and, with your consent, to the MSIL medical centre.')}
      {row('out', 'Sign out', 'Clears the reports from this phone', signOut)}
    </Screen>
  );
}
