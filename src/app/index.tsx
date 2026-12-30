import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '@/state/store';
import { Btn, Icon, st, T } from '@/ui/base';
import { C, FONT } from '@/ui/theme';

/** Staff ID and a one-time code. Any 6 digits work in this pilot build. */
export default function SignIn() {
  const safe = useSafeAreaInsets();
  const { signIn } = useStore();
  const [id, setId] = useState('');
  const [step, setStep] = useState<'id' | 'code'>('id');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const send = () => (/^\d{4,}$/.test(id.trim()) ? (setErr(''), setStep('code')) : setErr('Enter your staff ID, numbers only.'));
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: C.navy }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between' }} keyboardShouldPersistTaps="handled" bounces={false}>
        <View style={{ paddingTop: safe.top + 70, paddingHorizontal: 26, gap: 18 }}>
          <View style={[st.center, { width: 76, height: 76, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Svg width={46} height={46} viewBox="0 0 24 24"><Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={C.teal} /><Path d="M6 11h3l1-2.2 1.6 4.4L13 11h5" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </View>
          <View>
            <T w={700} size={12} color="#7FE0CF" style={{ letterSpacing: 1.4 }}>MSIL EMPLOYEE WELLNESS</T>
            <T accessibilityRole="header" w={800} size={32} color={C.white} style={{ marginTop: 8 }}>Your health reports, in one place</T>
            <T size={15.5} color={C.onNavy} style={{ marginTop: 10 }}>Annual checkup results from the hospital, with every value against its range.</T>
          </View>
        </View>
        <View style={[sx.sheet, { paddingBottom: safe.bottom + 24 }]}>
          {step === 'id' ? (
            <>
              <T w={800} size={21}>Sign in</T>
              <View style={sx.field}>
                <T size={12} color={C.muted}>Staff ID</T>
                <TextInput accessibilityLabel="Staff ID" value={id} onChangeText={setId} keyboardType="number-pad" placeholder="e.g. 48217" placeholderTextColor={C.grey} style={sx.input} onSubmitEditing={send} />
              </View>
              {!!err && <T w={500} color={C.rust}>{err}</T>}
              <Btn title="Send code" onPress={send} />
            </>
          ) : (
            <>
              <View style={[st.row, { gap: 6 }]}>
                <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => { setStep('id'); setCode(''); }} style={[st.center, { width: 40, height: 40, marginLeft: -8 }]}><Icon name="back" /></Pressable>
                <View style={{ flex: 1 }}><T w={800} size={21}>Enter the code</T><T size={13} color={C.muted}>Sent to your registered mobile number</T></View>
              </View>
              <View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={[st.center, sx.digit, i === code.length && { borderColor: C.teal, borderWidth: 2 }]}><T w={700} size={22}>{code[i] ?? ''}</T></View>)}
                </View>
                <TextInput accessibilityLabel="6-digit code" autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="sms-otp" maxLength={6} value={code} onChangeText={(t) => setCode(t.replace(/\D/g, ''))} caretHidden style={[StyleSheet.absoluteFill, { opacity: 0.01 }]} />
              </View>
              <Btn title="Verify and continue" disabled={code.length < 6} onPress={() => signIn(id.trim())} />
            </>
          )}
          <T size={12.5} center color={C.muted}>Pilot build: any staff ID and any 6-digit code work.</T>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const sx = StyleSheet.create({
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, gap: 14, marginTop: 40 },
  field: { backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, paddingVertical: 8 },
  input: { fontFamily: FONT[500], fontSize: 17, color: C.ink, paddingVertical: 3, paddingHorizontal: 0 },
  digit: { flex: 1, height: 56, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
});
