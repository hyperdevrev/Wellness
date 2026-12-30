import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { EMPLOYEE, STEP_INFO } from '@/data/content';
import { nextStep, STEPS } from '@/data/rules';
import { useStore } from '@/state/store';
import { Avatar, Icon, Screen, st, T, Tag } from '@/ui/base';
import { useFeedback } from '@/ui/feedback';
import { C } from '@/ui/theme';

const GAP = 114;
const TOP = 46;
const EDGE = 62;

/** A road from the signed offer to the end of onboarding. Arjun's photo marks where he is. */
export default function Roadmap() {
  const { s } = useStore();
  const { toast } = useFeedback();
  const [w, setW] = useState(0);
  const next = nextStep(s.done);
  const reached = next ? STEPS.indexOf(next) : STEPS.length - 1;
  const pt = (i: number) => [i % 2 ? w - EDGE : EDGE, TOP + i * GAP];
  const road = (to: number) => {
    let d = `M${pt(0).join(' ')}`;
    for (let i = 1; i <= to; i++) {
      const [ax, ay] = pt(i - 1);
      const [bx, by] = pt(i);
      d += ` C${ax} ${ay + 66} ${bx} ${by - 66} ${bx} ${by}`;
    }
    return d;
  };
  return (
    <Screen title="My roadmap" eyebrow={`${STEPS.filter((x) => s.done[x]).length} of 5 done`}>
      <View style={{ height: TOP + GAP * 4 + 60 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {w > 0 && (
          <>
            <Svg width={w} height={TOP + GAP * 4 + 60} style={{ position: 'absolute' }}>
              <Path d={road(4)} stroke="#DDE1EA" strokeWidth={18} strokeLinecap="round" fill="none" />
              {reached > 0 && <Path d={road(reached)} stroke={C.navy} strokeWidth={18} strokeLinecap="round" fill="none" />}
              <Path d={road(4)} stroke="#FFFFFF" strokeWidth={2.5} strokeDasharray={[9, 10]} fill="none" />
            </Svg>
            {STEPS.map((id, i) => {
              const x = STEP_INFO[id];
              const left = i % 2 === 0;
              const done = s.done[id];
              const now = id === next;
              const ink = done ? C.amber : now ? C.ink : C.navy;
              return (
                <Pressable key={id} accessibilityRole="button" accessibilityLabel={`${x.roadTitle}, ${x.roadDate}${done ? ', done' : now ? ', next' : ''}`} onPress={() => (!s.done.offer && id !== 'offer' ? toast('Opens after you sign your offer') : router.push(x.route))}
                  style={{ position: 'absolute', top: TOP + i * GAP - 33, [left ? 'left' : 'right']: EDGE - 33, flexDirection: left ? 'row' : 'row-reverse', alignItems: 'center', gap: 13 }}>
                  <View style={[st.center, { width: 66, height: 66, borderRadius: 33, backgroundColor: done ? C.navy : now ? C.amber : C.white, borderWidth: 4, borderColor: C.grey, boxShadow: '0px 12px 20px -8px rgba(17,19,28,0.5)' }]}>
                    <Icon name={x.icon} size={27} width={1.8} color={ink} />
                  </View>
                  {done && <View style={[st.center, { position: 'absolute', [left ? 'left' : 'right']: left ? 46 : -4, bottom: 2, width: 25, height: 25, borderRadius: 13, backgroundColor: C.amber, borderWidth: 3, borderColor: C.grey }]}><Icon name="ok" size={12} width={3.6} /></View>}
                  {now && <View style={{ position: 'absolute', [left ? 'left' : 'right']: -12, top: -12 }}><Avatar photo={EMPLOYEE.photo} name={EMPLOYEE.name} size={36} ring={C.white} /></View>}
                  <View style={{ width: Math.min(180, w - 170), alignItems: left ? 'flex-start' : 'flex-end' }}>
                    <T w={700} size={16}>{x.roadTitle}</T>
                    <T size={13} color={C.muted}>{x.roadDate}</T>
                    {now && <View style={{ marginTop: 4 }}><Tag text="Next" kind="amber" /></View>}
                  </View>
                </Pressable>
              );
            })}
          </>
        )}
      </View>
    </Screen>
  );
}
