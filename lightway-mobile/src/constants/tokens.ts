export const colors = {
  // Marque & accents
  orange: '#FA7F02',
  orangeSoft: 'rgba(250, 127, 2, 0.14)',

  // Neutres de la charte
  black: '#000000',
  charcoal: '#1A1A1A',
  gray: '#8A8A8A',
  surfaceLight: '#F2F2F2',
  white: '#FFFFFF',

  // Surfaces & textes d'interface
  headerBg: '#000000',
  screenBgDark: '#000000',
  cardBgLight: '#FFFFFF',
  cardBgDark: '#1A1A1A',
  inputBg: '#F2F2F2',
  inputBgDark: '#1A1A1A',
  borderSubtle: '#DDDDDD',
  borderDark: '#2E2E2E',

  textPrimary: '#000000',
  textSecondary: '#666666',
  textMuted: '#777777',
  placeholder: '#A3A3A3',
  textInverse: '#FFFFFF',
  textOnOrange: '#000000',

  // États fonctionnels
  error: '#DC2626',
  errorBg: '#FEF2F2',
  success: '#16A34A',
} as const;

export const fontFamily = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semiBold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  extraBold: 'Outfit_800ExtraBold',
} as const;

export const typography = {
  title1: { fontFamily: fontFamily.bold, fontSize: 28, lineHeight: 34 },
  title2: { fontFamily: fontFamily.bold, fontSize: 20, lineHeight: 26 },
  subtitle: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  body: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  bodyMedium: { fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  input: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 19 },
  button: { fontFamily: fontFamily.semiBold, fontSize: 14, lineHeight: 19 },
  caption: { fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 15 },
  captionBold: { fontFamily: fontFamily.bold, fontSize: 10, lineHeight: 13 },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 24,
  xl: 28,
  pill: 999,
} as const;