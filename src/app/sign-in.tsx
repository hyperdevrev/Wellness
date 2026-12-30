import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { EMPLOYEE, IMG } from '@/data/content';
import { api } from '@/services/api';
import { askPermission } from '@/services/notify';
import { useStore } from '@/state/store';
import { ART } from '@/ui/art';
import { Btn, Icon, NATIVE, st, T } from '@/ui/base';
import { C, FONT } from '@/ui/theme';

/** Windows login, OTP login and code entry, as in the HR Assist design. */
export default function SignIn() {
  const safe = useSafeAreaInsets();
  const { set } = useStore();
  const [mode, setMode] = useState<'windows' | 'otp' | 'code'>('windows');
  const [staff, setStaff] = useState('');
  const [password, setPassword] = useState('');
  const [hidden, setHidden] = useState(true);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const enter = async () => {
    setWelcome(true);
    await askPermission();
    setTimeout(() => set({ signedIn: true, role: 'employee' }), 1800);
  };
  const submit = async () => {
    setError('');
    if (mode === 'otp') return /^\d{4,}$/.test(staff) ? setMode('code') : setError('Enter your staff ID, numbers only.');
    if (mode === 'code') return enter();
    setBusy(true);
    const r = await api.signIn(staff, password);
    setBusy(false);
    if (r.ok) enter();
    else setError(r.error ?? 'Sign in did not work. Try again.');
  };

  if (welcome) return <Welcome />;
  const tab = (id: 'windows' | 'otp', label: string, icon: 'windows' | 'chat') => {
    const on = mode === id;
    return (
      <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { setMode(id); setError(''); }} style={[st.center, sx.tab, on && { backgroundColor: C.navy }]}>
        <Icon name={icon} size={15} fill={id === 'windows'} width={id === 'windows' ? 0 : 1.9} color={on ? C.white : 'rgba(17,19,28,0.7)'} />
        <T w={on ? 700 : 500} size={13.5} color={on ? C.white : 'rgba(17,19,28,0.75)'}>{label}</T>
      </Pressable>
    );
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <Image source={IMG.vitara} blurRadius={5} resizeMode="cover" style={{ position: 'absolute', left: 0, right: 0, top: 0, width: '100%', height: '66%' }} accessible={false} />
      <LinearGradient colors={['rgba(14,15,23,0.94)', 'rgba(14,15,23,0.55)', 'rgba(17,19,28,0.72)']} locations={[0, 0.45, 1]} style={[StyleSheet.absoluteFill, { bottom: '34%' }]} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between' }} keyboardShouldPersistTaps="handled" bounces={false}>
          <View style={{ alignItems: 'center', gap: 18, paddingTop: safe.top + 60, paddingBottom: 30 }}>
            <View style={{ backgroundColor: C.white, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9 }}>
              <Image source={IMG.logo} style={{ width: 152, height: 16 }} resizeMode="contain" accessibilityLabel="Maruti Suzuki" />
            </View>
            <SvgXml xml={ART.hrAssist} width={250} height={77} />
          </View>
          <View style={[sx.sheet, { paddingBottom: safe.bottom + 22 }]}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(18,21,33,0.2)', alignSelf: 'center' }} />
            {mode === 'code' ? (
              <>
                <View style={[st.row, { gap: 6 }]}>
                  <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => { setMode('otp'); setCode(''); }} style={[st.center, { width: 44, height: 44, marginLeft: -10 }]}><Icon name="back" width={2.2} /></Pressable>
                  <View style={st.flex}>
                    <T accessibilityRole="header" w={700} size={22}>Enter the code</T>
                    <T size={13} color={C.muted}>Sent to your registered mobile number</T>
                  </View>
                </View>
                <View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={[st.center, sx.digit, i === code.length && { borderColor: C.navy, borderWidth: 2 }]}><T w={600} size={23}>{code[i] ?? ''}</T></View>)}
                  </View>
                  <TextInput accessibilityLabel="6-digit code" autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="sms-otp" maxLength={6} value={code} onChangeText={(t) => setCode(t.replace(/\D/g, ''))} caretHidden style={[StyleSheet.absoluteFill, { opacity: 0.01 }]} />
                </View>
                <Btn kind="navy" title="Verify" disabled={code.length < 6} onPress={submit} />
              </>
            ) : (
              <>
                <View>
                  <T w={700} size={11.5} color={C.navy} style={{ letterSpacing: 1.4 }}>EX NEXT · EMPLOYEE EXPERIENCE</T>
                  <T accessibilityRole="header" w={700} size={22} style={{ marginTop: 5 }}>Meet the new HR Assist</T>
                  <T size={13.5} color={C.muted}>Leave, pay, people & more — all in one place</T>
                </View>
                <View accessibilityRole="tablist" style={sx.tabs}>{tab('windows', 'Windows login', 'windows')}{tab('otp', 'OTP login', 'chat')}</View>
                <View style={sx.field}>
                  <T size={12} color={C.muted}>Staff ID</T>
                  <TextInput accessibilityLabel="Staff ID" value={staff} onChangeText={setStaff} keyboardType="number-pad" placeholder="e.g. 104582" placeholderTextColor="rgba(17,19,28,0.4)" style={sx.input} />
                </View>
                {mode === 'windows' && (
                  <View style={[sx.field, st.row]}>
                    <View style={st.flex}>
                      <T size={12} color={C.muted}>Windows password</T>
                      <TextInput accessibilityLabel="Windows password" value={password} onChangeText={setPassword} secureTextEntry={hidden} autoCapitalize="none" autoComplete="off" placeholder="Enter your password" placeholderTextColor="rgba(17,19,28,0.4)" style={sx.input} onSubmitEditing={submit} />
                    </View>
                    <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show password' : 'Hide password'} onPress={() => setHidden(!hidden)} style={[st.center, { width: 44, height: 44, marginRight: -8 }]}><Icon name={hidden ? 'eyeOff' : 'eye'} size={20} width={1.8} color={C.muted} /></Pressable>
                  </View>
                )}
                {!!error && <T accessibilityLiveRegion="polite" w={500} color={C.navy}>{error}</T>}
                <Btn kind="navy" title={busy ? 'Signing in' : mode === 'windows' ? 'Sign in' : 'Send code'} disabled={busy} onPress={submit} />
              </>
            )}
            <T size={12.5} center color={C.muted}>POC build. Use any ID and any sample {mode === 'windows' ? 'password' : 'code'}. Do not enter your real password.</T>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Welcome() {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 1700, useNativeDriver: NATIVE }).start(); }, [v]);
  return (
    <View style={[st.center, { flex: 1, backgroundColor: C.ink }]}>
      <LinearGradient colors={['rgba(18,21,33,0)', C.navy, 'rgba(18,21,33,0)']} style={[StyleSheet.absoluteFill, { opacity: 0.75 }]} />
      <Animated.View style={{ alignItems: 'center', gap: 6, opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }) }}>
        <T w={500} size={13} color={C.onNavy}>Good morning</T>
        <T w={300} size={38} color={C.white}>Welcome</T>
        <T w={600} size={19} color={C.white}>{EMPLOYEE.title}</T>
        <View style={{ width: 90, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.2)', marginTop: 26 }}>
          <Animated.View style={{ flex: 1, backgroundColor: C.amber, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-90, 0] }) }] }} />
        </View>
      </Animated.View>
    </View>
  );
}

const sx = StyleSheet.create({
  sheet: { backgroundColor: 'rgba(246,247,251,0.96)', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  tabs: { flexDirection: 'row', padding: 3, borderRadius: 14, backgroundColor: 'rgba(254,254,254,0.75)' },
  tab: { flex: 1, height: 42, borderRadius: 12, flexDirection: 'row', gap: 7 },
  field: { borderRadius: 14, backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(18,21,33,0.08)' },
  input: { fontFamily: FONT[400], fontSize: 16, color: C.ink, paddingVertical: 2, paddingHorizontal: 0, minHeight: 28 },
  digit: { flex: 1, height: 56, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
});
