import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { Param, Report } from '@/api/types';
import { C, FLAG, FONT } from './theme';

/** One parameter across checkups, with the reference range as a band. */
export function Trend({ points, height = 170, mini }: { points: { r: Report; p: Param }[]; height?: number; mini?: boolean }) {
  const [w, setW] = useState(0);
  if (points.length < 2) return null;
  const last = points[points.length - 1].p;
  const vals = points.map((x) => x.p.num as number);
  const lo0 = Math.min(...vals, last.min ?? Infinity), hi0 = Math.max(...vals, last.max ?? -Infinity);
  const pad = (hi0 - lo0 || 1) * 0.18, lo = lo0 - pad, hi = hi0 + pad;
  const top = mini ? 6 : 24, bottom = mini ? 6 : 26, side = mini ? 8 : 26, right = mini ? 8 : 58;
  const y = (v: number) => top + (1 - (v - lo) / (hi - lo)) * (height - top - bottom);
  const x = (i: number) => side + (i * (w - side - right)) / (points.length - 1);
  const d = points.map((pt, i) => `${i ? 'L' : 'M'}${x(i)} ${y(pt.p.num as number)}`).join(' ');
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={`Trend: ${points.map((pt) => `${pt.r.orderedAt?.getFullYear()}: ${pt.p.value}`).join(', ')}`}>
      {w > 0 && (
        <Svg width={w} height={height}>
          {last.min !== null && last.max !== null && <Rect x={0} y={y(last.max)} width={w} height={y(last.min) - y(last.max)} fill="#DDF2EC" rx={6} />}
          {!mini && last.max !== null && <SvgText x={w - 2} y={y(last.max) - 4} fontSize={10.5} fill={C.tealD} textAnchor="end" fontFamily={FONT[500]}>{`max ${last.max}`}</SvgText>}
          {!mini && last.min !== null && <SvgText x={w - 2} y={y(last.min) + 13} fontSize={10.5} fill={C.tealD} textAnchor="end" fontFamily={FONT[500]}>{`min ${last.min}`}</SvgText>}
          <Path d={d} stroke={C.navy} strokeWidth={mini ? 2 : 2.5} fill="none" strokeLinejoin="round" />
          {points.map((pt, i) => (
            <G key={i}>
              {!mini && <Line x1={x(i)} x2={x(i)} y1={height - bottom + 4} y2={height - bottom + 8} stroke={C.grey} />}
              <Circle cx={x(i)} cy={y(pt.p.num as number)} r={mini ? 3.5 : 6} fill={FLAG[pt.p.flag].fg} stroke={C.white} strokeWidth={2} />
              {!mini && <SvgText x={x(i)} y={y(pt.p.num as number) - 11} fontSize={12} fontWeight="700" fill={C.ink} textAnchor="middle" fontFamily={FONT[700]}>{pt.p.value}</SvgText>}
              {!mini && <SvgText x={x(i)} y={height - 4} fontSize={11.5} fill={C.muted} textAnchor="middle" fontFamily={FONT[500]}>{String(pt.r.orderedAt?.getFullYear() ?? '')}</SvgText>}
            </G>
          ))}
        </Svg>
      )}
    </View>
  );
}
