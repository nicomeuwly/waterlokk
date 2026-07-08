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
