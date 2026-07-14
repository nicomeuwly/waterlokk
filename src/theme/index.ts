export const Colors = {
  primaryDark: '#0B3D5C',
  secondaryBlue: '#1F6E8C',
  accentCyan: '#3E9BC7',
  background: '#F3F7F9',
  backgroundDark: '#07314A',
  backgroundElement: '#EAF1F4',
  white: '#FFFFFF',
  textPrimary: '#0C1C26',
  textSecondary: '#5C6F7A',
  textTertiary: '#9DAAB2',
  border: '#EBF0F2',
  borderActive: '#0B3D5C',
  accent: '#DE9A2F',
  accentAmber: '#BC6418',
  error: '#D93025',
  // Water rendering (shared by home + unlock backgrounds)
  waterSurface: '#1A6A8A',
  waterDeep: '#07314A',
  nightOverlay: 'rgba(7,20,30,0.38)',
  success: '#2E7D32',
} as const;

// Space Grotesk — installed via @expo-google-fonts/space-grotesk
// Font keys match what useFonts registers in _layout.tsx
export const Fonts = {
  regular:    'SpaceGrotesk_400Regular',
  medium:     'SpaceGrotesk_500Medium',
  semiBold:   'SpaceGrotesk_600SemiBold',
  bold:       'SpaceGrotesk_700Bold',
} as const;

export const Radius = {
  sm: 12,
  md: 18,
  lg: 20,
  xl: 24,
  xxl: 28,
  full: 999,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  screen: 24,
} as const;

export const ButtonHeight = {
  primary: 58,
  unlock: 60,
} as const;

// The floating tab bar island (64pt) plus its 10pt gap from the safe area.
// Screens must pad their bottom content by insets.bottom + TabBarHeight.
export const TabBarHeight = 74;

// Motion vocabulary — one set of springs/durations for the whole app.
// `press` mimics UIKit's responsive touch-down; `gentle` for layout settles;
// `bouncy` reserved for celebratory moments (goal reached, unlock).
export const Motion = {
  spring: {
    press: { damping: 18, stiffness: 320, mass: 0.6 },
    gentle: { damping: 22, stiffness: 180, mass: 1 },
    bouncy: { damping: 12, stiffness: 160, mass: 1 },
  },
  duration: {
    fast: 180,
    base: 280,
    slow: 450,
    count: 650,
  },
  pressScale: 0.97,
} as const;

// Frosted-glass surfaces. Real blur on iOS only — Android/web get a
// near-opaque fill (perf budget: no BlurView outside iOS).
export const Glass = {
  light: {
    backgroundColor: 'rgba(255,255,255,0.70)',
    borderColor: 'rgba(255,255,255,0.55)',
    fallbackColor: 'rgba(255,255,255,0.94)',
    blurIntensity: 28,
    blurTint: 'light',
  },
  dark: {
    backgroundColor: 'rgba(9,36,54,0.45)',
    borderColor: 'rgba(255,255,255,0.14)',
    fallbackColor: 'rgba(9,36,54,0.92)',
    blurIntensity: 30,
    blurTint: 'dark',
  },
} as const;

export const Shadow = {
  light: {
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  medium: {
    shadowColor: '#0B3D5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  heavy: {
    shadowColor: '#07314A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 30,
    elevation: 10,
  },
} as const;
