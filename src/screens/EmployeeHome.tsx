import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';
import { router, useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { EMPLOYEE, IMG, STEP_INFO } from '@/data/content';
import { daysText, range } from '@/data/dates';
import { service } from '@/data/modules';
import { nextStep, STEPS } from '@/data/rules';
import type { StepId } from '@/data/types';
import { useStore } from '@/state/store';
import { Heading, Icon, NATIVE, st, T, tap } from '@/ui/base';
import { Carousel, Hero, MediaCard, Tiles } from '@/ui/blocks';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';
import { HomeFrame } from './HomeFrame';

export function EmployeeHome() {
  const { s } = useStore();
  const { toast } = useFeedback();
  const next = nextStep(s.done);
  const L = s.leave;
  const working = s.firstFriday || !!L;
  const count = STEPS.filter((x) => s.done[x]).length;

  const hero = L
    ? <Hero art="week" eyebrow="Leave request" title={L.status === 'With manager' ? 'Your leave is with Vikram Rao' : `Your leave is ${L.status.toLowerCase()}`} text={`${range(L.from, L.to)} · ${daysText(L.from, L.to)}`} cta="See status" onPress={() => router.push('/leave-status')} />
    : s.firstFriday
      ? <Hero art="week" eyebrow="Friday 15 January" title="9 h 30 min left this week" text="You have completed 39 h 30 min of 49 hours. Stay until 6:15 PM to finish." cta="View my week" onPress={() => router.push('/week')} />
      : next
        ? <Hero {...STEP_INFO[next]} onPress={() => router.push(STEP_INFO[next].route)} />
        : <Hero art="press" eyebrow="All done" title="Your onboarding is complete" text="You are ready for your first week in the Press Shop." cta="View my progress" onPress={() => router.push('/progress')} />;

  const quick = working ? ['week', 'leave', 'area', 'dials', 'people', 'progress'] : s.done.offer ? ['roadmap', 'stay', 'bus', 'area', 'dials', 'people'] : ['offer', 'dials', 'people'];

  return (
    <HomeFrame focus={L?.status ?? (s.firstFriday ? 'friday' : next ?? 'done')} name={EMPLOYEE.title} header={working ? <WeekStrip /> : (
      <>
        <T w={600} size={15} color={C.white}>My onboarding <T w={600} size={15} color={C.amber}>· {count} of 5 done</T></T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {STEPS.map((id) => <Step key={id} id={id} done={s.done[id]} next={id === next} onPress={() => (!s.done.offer && id !== 'offer' ? toast('Opens after you sign your offer') : router.push(STEP_INFO[id].route))} />)}
        </View>
      </>
    )}>
      {hero}
      <Heading title="Your Press Shop" action="See all" onPress={() => router.push('/area')} />
      <Carousel>
        <MediaCard art="pressStill" play title="Press Shop safety" text="Video, 24 seconds" onPress={() => router.push('/area?tab=0')} />
        <MediaCard art="helmet" width={150} title="PPE list" text="5 items to wear" onPress={() => router.push('/area?tab=1')} />
        <MediaCard art="coil" title="How the press line works" text="6 stages" onPress={() => router.push('/area?tab=2')} />
        {!working && <MediaCard photo={IMG.plant} title="Inside Plant A" text="Your orientation, Thu 7 Jan" onPress={() => router.push('/bus?tab=1')} />}
        <SafetyVideo />
      </Carousel>
      <Heading title="Quick actions" action="All services" icon="grid" onPress={() => router.push('/services')} />
      <Tiles items={quick.map(service)} />
    </HomeFrame>
  );
}

function Step({ id, done, next, onPress }: { id: StepId; done: boolean; next: boolean; onPress: () => void }) {
  const info = STEP_INFO[id];
  const [spin] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!next) return;
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: NATIVE }));
    a.start();
    return () => a.stop();
  }, [next, spin]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${info.label}${done ? ', done' : next ? ', next' : ''}`} onPress={() => { tap(); onPress(); }} style={{ alignItems: 'center', gap: 6, width: 66 }}>
      <View style={[st.center, { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: done ? C.amber : next ? 'transparent' : 'rgba(255,255,255,0.3)', backgroundColor: next ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)' }]}>
        {next && (
          <Animated.View style={{ position: 'absolute', transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
            <Svg width={56} height={56}>
              <Circle cx={28} cy={28} r={26.5} stroke="rgba(255,255,255,0.3)" strokeWidth={2.5} fill="none" />
              <Circle cx={28} cy={28} r={26.5} stroke={C.amber} strokeWidth={2.5} fill="none" strokeDasharray={[54, 167]} strokeLinecap="round" />
            </Svg>
          </Animated.View>
        )}
        <Icon name={info.icon} size={23} width={1.8} color={done ? C.amber : C.white} />
        {done && <View style={[st.center, { position: 'absolute', right: -4, bottom: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: C.amber, borderWidth: 2.5, borderColor: C.navy }]}><Icon name="ok" size={11} width={3.6} /></View>}
      </View>
      <T size={12} w={next ? 700 : 500} color={next ? C.white : C.onNavy} center numberOfLines={1}>{info.label}</T>
    </Pressable>
  );
}

function WeekStrip() {
  return (
    <>
      <T w={600} size={15} color={C.white}>Your first week <T w={600} size={15} color={C.amber}>· Onboarding done</T></T>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[['Mon', '9:50'], ['Tue', '10:05'], ['Wed', '9:45'], ['Thu', '9:50'], ['Fri', 'Today']].map(([d, v], i) => (
          <View key={d} style={[st.center, { flex: 1, borderRadius: 14, paddingVertical: 9, backgroundColor: i === 4 ? C.amber : 'rgba(255,255,255,0.13)' }]}>
            <T size={12.5} color={i === 4 ? C.ink : C.onNavy}>{d}</T>
            <T w={700} size={13.5} color={i === 4 ? C.ink : C.white}>{v}</T>
          </View>
        ))}
      </View>
    </>
  );
}

// ---------- Safety video from Liferay ----------

const BASE_URL = 'https://app4.creanttechnologies.com';
const DOCUMENT_ID = '38086';

// TESTING ONLY: EXPO_PUBLIC_ values are still readable inside the built app.
// Before release, get the token from your own backend instead.
const CLIENT_ID = 'id-138f5666-ca6b-ba68-fbff-9d321442be4d';
const CLIENT_SECRET = 'secret-465e721b-cf1b-d673-dbce-1872d9ac382';

let pending: Promise<string> | null = null;

/** Downloads the video once per app launch. */
function loadSafetyVideo(): Promise<string> {
  if (!pending) {
    pending = download().catch((err) => {
      pending = null; // allow a retry
      throw err;
    });
  }
  return pending;
}

async function download(): Promise<string> {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Liferay client ID or secret is missing in .env');
  }

  let step = 'Login';
  try {
    const body = new URLSearchParams();
    body.append('grant_type', 'client_credentials');
    body.append('client_id', CLIENT_ID.trim());
    body.append('client_secret', CLIENT_SECRET.trim());

    const tokenRes = await axios.post(`${BASE_URL}/o/oauth2/token`, body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    const token = tokenRes.data?.access_token;
    if (!token) throw new Error('Access token not received');

    step = 'Video';
    const docRes = await axios.get(
      `${BASE_URL}/o/headless-delivery/v1.0/documents/${DOCUMENT_ID}?nestedFields=contentValue`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const content: string | undefined = docRes.data?.contentValue;
    if (!content) throw new Error('Video content not found');

    step = 'Saving';
    const uri = `${FileSystem.cacheDirectory}home-safety-video-${DOCUMENT_ID}.mp4`;
    await FileSystem.writeAsStringAsync(uri, content.replace(/^data:[^;]+;base64,/, ''), {
      encoding: FileSystem.EncodingType.Base64,
    });
    return uri;
  } catch (err: any) {
    const status = err.response?.status;
    console.log('Liferay Video Error:', step, status, JSON.stringify(err.response?.data) ?? err.message);
    throw new Error(status ? `${step} failed (${status})` : err.message || 'Unable to load video');
  }
}

/** Waits for a tap, then downloads and plays the video. */
function SafetyVideo() {
  const [uri, setUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await loadSafetyVideo();
      if (mounted.current) setUri(result);
    } catch (err: any) {
      if (mounted.current) setError(err.message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  return (
    <View style={{ width: 196, height: 132, borderRadius: 24, overflow: 'hidden', backgroundColor: C.navy }}>
      {uri && !error ? (
        <Player uri={uri} onError={setError} />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={error ? 'Retry safety video' : 'Play safety video'}
          disabled={loading}
          onPress={load}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16 }}
        >
          {loading ? (
            <>
              <ActivityIndicator size="large" color={C.white} />
              <T color={C.white} size={13}>Loading safety video...</T>
            </>
          ) : error ? (
            <>
              <T color={C.white} size={13} center>{error}</T>
              <T color={C.amber} size={13} w={700}>Tap to retry</T>
            </>
          ) : (
            <>
              <Svg width={48} height={48} viewBox="0 0 56 56">
                <Circle cx={28} cy={28} r={28} fill={C.amber} />
                <Path d="M23 18l16 10-16 10z" fill={C.ink} />
              </Svg>
              <T color={C.white} size={13} w={700} center>Watch safety video</T>
            </>
          )}
        </Pressable>
      )}
    </View>
  );
}

function Player({ uri, onError }: { uri: string; onError: (message: string) => void }) {
  const player = useVideoPlayer({ uri }, (p) => p.play());

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status, error }) => {
      if (status === 'error') {
        console.log('Video playback error:', error?.message);
        onError('This video could not be played');
      }
    });
    return () => sub.remove();
  }, [player, onError]);

  // Stop the sound when the user opens another screen.
  useFocusEffect(
    useCallback(
      () => () => {
        try {
          player.pause();
        } catch {
          // The player was already released.
        }
      },
      [player]
    )
  );

  return (
    <VideoView
      player={player}
      style={{ width: '100%', height: '100%' }}
      nativeControls
      contentFit="contain"
      fullscreenOptions={{ enable: true }}
      surfaceType="textureView"
    />
  );
}
