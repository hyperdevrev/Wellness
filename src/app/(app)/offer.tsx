// import { router } from 'expo-router';
// import { useMemo, useState } from 'react';
// import { Image, PanResponder, Pressable, View } from 'react-native';
// import Svg, { Path } from 'react-native-svg';
// import { EMPLOYEE, IMG, OFFER } from '@/data/content';
// import { api } from '@/services/api';
// import { useStore } from '@/state/store';
// import { Box, Btn, Card, Facts, Screen, st, T, Tag } from '@/ui/base';
// import { Result, Sheet } from '@/ui/blocks';
// import { C, SHADOW } from '@/ui/theme';

// const PAD = { w: 330, h: 150 };

// export default function Offer() {
//   const { s, set, finish } = useStore();
//   const [open, setOpen] = useState(false);
//   const [ok, setOk] = useState(false);
//   const signed = s.done.offer;

//   const sign = async (paths: string[], typed: boolean) => {
//     await api.signOffer();
//     set({ signature: paths, typedName: typed });
//     finish('offer');
//     setOpen(false);
//     setTimeout(() => setOk(true), 350);
//   };
//   return (
//     <Screen title="Your offer letter" eyebrow={signed ? 'Signed' : 'Ready to sign'} footer={signed ? undefined : <Btn title="Sign offer" icon="pen" style={st.flex} onPress={() => setOpen(true)} />}>
//       <Card><Facts items={[['Role', EMPLOYEE.role], ['Area', EMPLOYEE.area], ['Work location', EMPLOYEE.plant], ['Joining date', EMPLOYEE.joining]]} /></Card>
//       <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20, gap: 10, boxShadow: SHADOW.card }}>
//         <View style={[st.row, { justifyContent: 'space-between', marginBottom: 6 }]}>
//           <Image source={IMG.logo} style={{ width: 142, height: 15 }} resizeMode="contain" accessibilityLabel="Maruti Suzuki" />
//           <T size={12.5} color={C.muted}>{OFFER.date}</T>
//         </View>
//         <T w={700}>Dear {EMPLOYEE.first},</T>
//         {OFFER.paragraphs.map((p) => <T key={p} size={14}>{p}</T>)}
//         <T size={14} color={C.muted}>{OFFER.annexure}</T>
//         <View style={{ height: 70, justifyContent: 'flex-end', borderBottomWidth: 1.5, borderBottomColor: 'rgba(17,19,28,0.5)' }}>
//           {signed && (s.typedName ? <T w={300} size={30} color={C.navy} style={{ fontStyle: 'italic' }}>{EMPLOYEE.name}</T> : <Ink paths={s.signature} width={150} height={68} />)}
//           {signed && <View style={{ position: 'absolute', right: 0, bottom: 10 }}><Tag text="Signed" icon="ok" /></View>}
//         </View>
//         <View style={[st.row, { justifyContent: 'space-between' }]}>
//           <T size={12.5} color={C.muted}>{EMPLOYEE.name}</T>
//           <T size={12.5} color={C.muted}>{signed ? `Signed ${OFFER.date}` : 'Sign here'}</T>
//         </View>
//       </View>
//       {signed && <Btn title="See my roadmap" arrow onPress={() => router.push('/roadmap')} />}
//       <Sheet open={open} onClose={() => setOpen(false)}><SignPad onSign={sign} /></Sheet>
//       <Result open={ok} title="Offer signed" text="Welcome to Maruti Suzuki, Arjun. A signed copy is saved in the app.">
//         <Btn title="See what happens next" onPress={() => { setOk(false); router.replace('/roadmap'); }} />
//       </Result>
//     </Screen>
//   );
// }
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
} from 'react-native';

import axios from 'axios';
import Pdf from 'react-native-pdf';

import { Screen } from '@/ui/base';
import { C } from '@/ui/theme';

// Liferay configuration
const API_KEY = 'https://app4.creanttechnologies.com'; // no slash at the end

const CLIENT_ID = 'id-138f5666-ca6b-ba68-fbff-9d321442be4d';
const CLIENT_SECRET = 'secret-465e721b-cf1b-d673-dbce-1872d9ac382';

const DOCUMENT_ID = '37881';

export default function Offer() {

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  useEffect(() => {
    loadOfferDocument();
  }, []);

  // STEP 1: Generate OAuth Access Token
  const loadOfferDocument = async () => {

    try {

      setLoading(true);
      setError('');

      console.log('Generating Liferay access token...');

      const tokenBody = new URLSearchParams();

      tokenBody.append('grant_type', 'client_credentials');
      tokenBody.append('client_id', CLIENT_ID);
      tokenBody.append('client_secret', CLIENT_SECRET);

      const tokenResponse = await axios({

        method: 'post',

        url: `${API_KEY}/o/oauth2/token`,

        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },

        data: tokenBody.toString(),

      });

      const token = tokenResponse.data.access_token;

      if (!token) {
        throw new Error('Access token not received from Liferay');
      }

      console.log('Access token generated successfully');

      // STEP 2: Get Document Details
      console.log('Fetching Liferay document...');

      const documentResponse = await axios({

        method: 'get',
        // nestedFields=contentValue returns the file itself as Base64
        url: `${API_KEY}/o/headless-delivery/v1.0/documents/${DOCUMENT_ID}?nestedFields=contentValue`,

        headers: {
          'Content-Type': 'application/json',

          Authorization: `Bearer ${token}`,
        },

      });

      const documentData = documentResponse.data;

      if (!documentData.contentValue) {
        throw new Error('Liferay did not return the file content');
      }

      // STEP 3: Show the PDF from the Base64 content (no second download)
      setPdfUrl(`data:application/pdf;base64,${documentData.contentValue}`);

    } catch (err: any) {

      console.log(
        'Liferay API Error:',
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load offer letter'
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <Screen
      title="Your offer letter"
      eyebrow="Employment Document"
    >

      <View style={styles.container}>

        {loading && (

          <View style={styles.center}>

            <ActivityIndicator
              size="large"
              color={C.navy}
            />

            <Text style={styles.message}>
              Loading your offer letter...
            </Text>

          </View>

        )}

        {!loading && error !== '' && (

          <View style={styles.center}>

            <Text style={styles.error}>
              {error}
            </Text>

          </View>

        )}

        {!loading && pdfUrl && (

          <Pdf

            source={{ uri: pdfUrl, cache: false }}

            style={styles.pdf}

            trustAllCerts={false}

            onLoadComplete={(pages) => {

              console.log(
                'PDF loaded successfully. Total pages:',
                pages
              );

            }}

            onError={(err) => {

              console.log('PDF Viewer Error:', err);
              setError(`Unable to display the offer letter PDF: ${String((err as any)?.message || err)}`);

            }}

          />

        )}

      </View>

    </Screen>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    minHeight: 500,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },

  pdf: {
    flex: 1,
    width: '100%',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  message: {
    marginTop: 12,
    color: '#666666',
  },

  error: {
    color: '#DC2626',
    textAlign: 'center',
  },

});
