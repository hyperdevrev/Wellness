import type { Flag } from '@/api/types';

export const C = {
  navy: '#161F73', navyD: '#0C1250', blue: '#2B37A8', teal: '#0E9F8A', tealD: '#07796A', tealL: '#E4F5F1',
  amber: '#C97C1E', amberL: '#FBF0E2', rust: '#B8503F', rustL: '#F8E6E2', red: '#A3192B', redL: '#FBE3E6',
  ink: '#141A35', muted: '#5B6484', grey: '#8D93AA', line: '#E1E6F5', pale: '#EEF1FC', bg: '#F5F7FC', white: '#FFFFFF', onNavy: '#B9C1F0',
};
export const FONT = { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold', 800: 'Inter_800ExtraBold' } as const;
export const SHADOW = { card: '0px 6px 18px -10px rgba(22,31,115,0.28)', lift: '0px 16px 32px -14px rgba(22,31,115,0.45)' };
export const BAR = 96;

export const FLAG: Record<Flag, { label: string; fg: string; bg: string }> = {
  normal: { label: 'Normal', fg: C.tealD, bg: C.tealL },
  high: { label: 'High', fg: C.rust, bg: C.rustL },
  low: { label: 'Low', fg: C.amber, bg: C.amberL },
  critical: { label: 'Critical', fg: C.red, bg: C.redL },
  text: { label: 'Result', fg: C.muted, bg: C.pale },
};
