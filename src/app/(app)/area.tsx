import { AREA_PEOPLE, PPE, PRESS_LINE, SAFETY_RULES } from '@/data/content';
import { useStore } from '@/state/store';
import { Arrow, Avatar, Box, Btn, Card, Heading, List, Pills, RoundBtn, Row, Screen, st, T, tap } from '@/ui/base';
import { Hero } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';
import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

const TABS = ['Safety', 'PPE', 'Press line', 'People'] as const;

export default function Area() {
  const p = useLocalSearchParams<{ tab?: string }>();
  const { s, finish } = useStore();
  const { toast } = useFeedback();
  const [tab, setTab] = useState(Number(p.tab ?? 0));
  const next = () => {
    if (tab < 3) return setTab(tab + 1);
    finish('area');
    toast('Press Shop introduction done');
    router.replace('/progress');
  };
  return (
    <Screen title="Press Shop" eyebrow="Your area, Plant A" tabs={TABS} tab={tab} onTab={setTab} scrollKey={tab} footer={s.done.area ? undefined : <Btn title={tab < 3 ? `Next: ${TABS[tab + 1]}` : 'I have seen my Press Shop'} style={st.flex} onPress={next} />}>
      {tab === 0 && <Safety />}
      {tab === 1 && <Protective />}
      {tab === 2 && <Line />}
      {tab === 3 && (
        <>
          {AREA_PEOPLE.map((x) => <Card key={x.name}><Row left={<Avatar photo={x.photo} name={x.name} size={56} />} title={x.name} text={x.role} right={<RoundBtn icon="dial" label={`Call ${x.name}`} onPress={() => toast('Sample contact. No phone number added yet.')} />} /></Card>)}
          <Card onPress={() => router.push('/dials')}><Row icon="dial" amber title="Emergency numbers" text="Fire, doctor, security by plant" right={<Arrow />} /></Card>
        </>
      )}
    </Screen>
  );
}


function Safety() {
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const DOCUMENT_ID = '37891';

  const API_KEY = 'https://app4.creanttechnologies.com';
  const CLIENT_ID = '';
  const CLIENT_SECRET = 'YOUR_EXISTING_CLIENT_SECRET';

  useEffect(() => {
    let mounted = true;

    const loadVideo = async () => {
      try {
        setLoading(true);
        setError('');

        // STEP 1: Generate OAuth token
        const tokenBody = new URLSearchParams();

        tokenBody.append('grant_type', 'client_credentials');
        tokenBody.append('client_id','id-138f5666-ca6b-ba68-fbff-9d321442be4d' );
        tokenBody.append('client_secret', 'secret-465e721b-cf1b-d673-dbce-1872d9ac382' );

        const tokenResponse = await axios.post(
          `${API_KEY}/o/oauth2/token`,
          tokenBody.toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          }
        );

        const token = tokenResponse.data.access_token;

        if (!token) {
          throw new Error('Access token not received');
        }

        // STEP 2: Fetch video from Liferay
        const documentResponse = await axios.get(
          `${API_KEY}/o/headless-delivery/v1.0/documents/${DOCUMENT_ID}?nestedFields=contentValue`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const documentData = documentResponse.data;

        if (!documentData.contentValue) {
          throw new Error('Video content not found');
        }

        // STEP 3: Save Base64 video locally
        const base64 = documentData.contentValue.replace(
          /^data:[^;]+;base64,/,
          ''
        );

        const fileName = `safety-video-${DOCUMENT_ID}.mp4`;
        const localUri = `${FileSystem.cacheDirectory}${fileName}`;

        await FileSystem.writeAsStringAsync(
          localUri,
          base64,
          {
            encoding: FileSystem.EncodingType.Base64,
          }
        );

        if (mounted) {
          setVideoUri(localUri);
        }

      } catch (err: any) {
        console.log(
          'Liferay Video Error:',
          err.response?.data || err.message
        );

        if (mounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            'Unable to load safety video'
          );
        }

      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadVideo();

    return () => {
      mounted = false;
    };
  }, []);

  const player = useVideoPlayer(
    videoUri ? { uri: videoUri } : null
  );

  return (
    <>
      {/* Actual Liferay Video */}
      <View
        style={{
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: C.navy,
          minHeight: 206,
        }}
      >
        {loading && (
          <View
            style={{
              height: 206,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <ActivityIndicator size="large" color={C.white} />
            <T color={C.white} size={13}>
              Loading safety video...
            </T>
          </View>
        )}

        {!loading && error !== '' && (
          <View
            style={{
              height: 206,
              justifyContent: 'center',
              alignItems: 'center',
              padding: 20,
            }}
          >
            <T color={C.white} center>
              {error}
            </T>
          </View>
        )}

        {!loading && videoUri && (
         <VideoView
  player={player}
  style={{
    width: '100%',
    height: 230,
  }}
  nativeControls
  contentFit="contain"
  fullscreenOptions={{ enable: true }}
  allowsPictureInPicture
/>
        )}
      </View>

      {/* Existing safety rules */}
      <Heading title="Five rules to remember" />

      <List>
        {SAFETY_RULES.map(([icon, text]) => (
          <Row
            key={text}
            icon={icon}
            title={text}
          />
        ))}
      </List>
    </>
  );
}


function Protective() {
  const { s, set } = useStore();
  const n = s.ppe.filter(Boolean).length;
  const on = (i: number) => (s.ppe[i] ? C.amber : '#E2E5EE');
  return (
    <>
      <Card style={{ alignItems: 'center' }}>
        <Svg width={248} height={290} viewBox="60 0 240 290" accessibilityLabel="Worker wearing protective equipment">
          <Ellipse cx={180} cy={276} rx={70} ry={9} fill="#DDE1EA" />
          <Path d="M150 190h24v76h-24zM186 190h24v76h-24z" fill={C.navyDeep} />
          <Path d="M140 112l-22 50M220 112l22 50" stroke={C.navy} strokeWidth={20} strokeLinecap="round" />
          <Path d="M138 108q42-18 84 0l10 88H128z" fill={C.navy} />
          <Path d="M152 104l10 92M208 104l-10 92M133 158h94" stroke={C.amber} strokeWidth={7} fill="none" />
          <Path d="M168 88h24v18h-24z" fill="#D79F74" />
          <Ellipse cx={180} cy={66} rx={25} ry={29} fill="#E8B48C" />
          <Path d="M151 54a29 27 0 0 1 58 0zM147 52h66v6h-66z" fill={on(0)} />
          <Path d="M160 62h40v11h-40z" fill={on(1)} stroke={C.ink} strokeWidth={2} />
          <Circle cx={206} cy={70} r={5} fill={on(2)} stroke={C.ink} strokeWidth={1.5} /><Circle cx={154} cy={70} r={5} fill={on(2)} stroke={C.ink} strokeWidth={1.5} />
          <Circle cx={116} cy={172} r={13} fill={on(3)} stroke="#BCC1CF" /><Circle cx={244} cy={172} r={13} fill={on(3)} stroke="#BCC1CF" />
          <Path d="M142 274v-10q0-8 10-8h22v18zM218 274v-10q0-8-10-8h-22v18z" fill={on(4)} stroke="#BCC1CF" />
        </Svg>
      </Card>
      <List>
        {PPE.map((x, i) => (
          <Pressable key={x} accessibilityRole="checkbox" accessibilityState={{ checked: s.ppe[i] }} onPress={() => { tap(); set((o) => ({ ppe: o.ppe.map((v, j) => (j === i ? !v : v)) })); }} style={[st.row, { minHeight: 30 }]}>
            <T w={600} size={15} style={st.flex}>{x}</T><Box on={s.ppe[i]} />
          </Pressable>
        ))}
      </List>
      <T size={13} center color={C.muted}>{n < 5 ? `Tap each item you know how to wear. ${n} of 5` : 'All 5 checked. You will collect these on Fri 8 Jan.'}</T>
    </>
  );
}

function Line() {
  const [i, setI] = useState(0);
  const x = PRESS_LINE[i];
  return (
    <>
      <Hero eyebrow={`Stage ${i + 1} of ${PRESS_LINE.length}`} title={x.name} text={x.text}>
        <View style={{ marginTop: 14, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)' }}>
          <Svg width="100%" height={206} viewBox="0 0 180 130">
            <Path d={x.path} stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d="M14 120h152" stroke={C.amber} strokeWidth={3} strokeDasharray={[10, 7]} />
          </Svg>
        </View>
      </Hero>
      <Pills items={PRESS_LINE.map((l) => l.name)} value={i} onChange={setI} />
    </>
  );
}
