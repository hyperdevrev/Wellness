/** Design tokens: colours from the MSIL Day One design (msil-new), layout from HR Assist. Change a value here and the whole app follows. */
export const C = {
  navy: '#121521',
  navyLight: '#3B4054',
  navyDeep: '#0E0F17',
  amber: '#FF6B3D',
  amberSoft: '#FFEFE6',
  white: '#FFFFFF',
  grey: '#F6F7FB',
  ink: '#11131C',
  muted: '#5B6175',
  onNavy: 'rgba(236,234,246,0.82)',
  line: 'rgba(18,21,33,0.12)',
  tint: 'rgba(18,21,33,0.07)',
} as const;

export const FONT = {
  300: 'Roboto_300Light',
  400: 'Roboto_400Regular',
  500: 'Roboto_500Medium',
  600: 'Roboto_600SemiBold',
  700: 'Roboto_700Bold',
} as const;

export const SHADOW = {
  card: '0px 14px 30px -18px rgba(17,19,28,0.35)',
  button: '0px 12px 24px -14px rgba(17,19,28,0.55)',
  chip: '4px 6px 12px -3px rgba(18,21,33,0.28)',
} as const;

/** Space kept free at the bottom of every page for the bottom bar, and for a fixed button above it. */
export const BAR_SPACE = 104;
export const FOOTER_SPACE = 172;
