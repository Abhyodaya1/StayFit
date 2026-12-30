import { Platform, TextStyle } from 'react-native';

/**
 * Gilroy font-family mapping.
 * Set GILROY_LOADED = true once these 4 files are placed in app/assets/fonts/
 * and registered via expo-font in app/app/_layout.tsx:
 *   - app/assets/fonts/Gilroy-Regular.ttf
 *   - app/assets/fonts/Gilroy-Medium.ttf
 *   - app/assets/fonts/Gilroy-SemiBold.ttf
 *   - app/assets/fonts/Gilroy-Bold.ttf
 */
export const GILROY_LOADED = false;

export const GILROY_FAMILIES = {
  regular: 'Gilroy-Regular',
  medium: 'Gilroy-Medium',
  semiBold: 'Gilroy-SemiBold',
  bold: 'Gilroy-Bold',
} as const;

const SYSTEM_FALLBACK = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

const SYSTEM_MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const FONT_FAMILIES = {
  regular: GILROY_LOADED ? GILROY_FAMILIES.regular : SYSTEM_FALLBACK,
  medium: GILROY_LOADED ? GILROY_FAMILIES.medium : SYSTEM_FALLBACK,
  semiBold: GILROY_LOADED ? GILROY_FAMILIES.semiBold : SYSTEM_FALLBACK,
  bold: GILROY_LOADED ? GILROY_FAMILIES.bold : SYSTEM_FALLBACK,

  // Semantic aliases
  headingBold: GILROY_LOADED ? GILROY_FAMILIES.bold : SYSTEM_FALLBACK,
  bodyRegular: GILROY_LOADED ? GILROY_FAMILIES.regular : SYSTEM_FALLBACK,
  bodyMedium: GILROY_LOADED ? GILROY_FAMILIES.medium : SYSTEM_FALLBACK,
  bodySemiBold: GILROY_LOADED ? GILROY_FAMILIES.semiBold : SYSTEM_FALLBACK,
  monoMedium: GILROY_LOADED ? GILROY_FAMILIES.medium : SYSTEM_MONO,
  monoSemiBold: GILROY_LOADED ? GILROY_FAMILIES.semiBold : SYSTEM_MONO,
  monoBold: GILROY_LOADED ? GILROY_FAMILIES.bold : SYSTEM_MONO,

  // Compatibility aliases
  spaceGroteskSemiBold: GILROY_LOADED ? GILROY_FAMILIES.semiBold : SYSTEM_FALLBACK,
  spaceGroteskBold: GILROY_LOADED ? GILROY_FAMILIES.bold : SYSTEM_FALLBACK,
  interRegular: GILROY_LOADED ? GILROY_FAMILIES.regular : SYSTEM_FALLBACK,
  interMedium: GILROY_LOADED ? GILROY_FAMILIES.medium : SYSTEM_FALLBACK,
  interSemiBold: GILROY_LOADED ? GILROY_FAMILIES.semiBold : SYSTEM_FALLBACK,
  jetbrainsMedium: GILROY_LOADED ? GILROY_FAMILIES.medium : SYSTEM_MONO,
  jetbrainsSemiBold: GILROY_LOADED ? GILROY_FAMILIES.semiBold : SYSTEM_MONO,
  jetbrainsBold: GILROY_LOADED ? GILROY_FAMILIES.bold : SYSTEM_MONO,
} as const;

export function resolveFontFamily(choice: string, bold = false): string {
  switch (choice) {
    case 'JetBrains Mono':
      return bold ? FONT_FAMILIES.monoBold : FONT_FAMILIES.monoMedium;
    case 'Gilroy':
    case 'Space Grotesk':
    case 'Bricolage Grotesque':
    case 'Plus Jakarta Sans':
    case 'DM Sans':
    case 'Inter':
    case 'Instrument Sans':
    default:
      return bold ? FONT_FAMILIES.bold : FONT_FAMILIES.regular;
  }
}

/**
 * Type scale strictly aligned to: 12, 14, 16, 20, 28, 36
 */
export const TYPOGRAPHY: Record<string, TextStyle> = {
  displayLg: {
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: '700',
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.9,
  },
  displayLgMobile: {
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  headlineLg: {
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: '700',
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  headlineMd: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontWeight: '600',
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  titleLg: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontWeight: '600',
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  titleMd: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
  },
  bodyLg: {
    fontFamily: FONT_FAMILIES.regular,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 22,
  },
  bodyMd: {
    fontFamily: FONT_FAMILIES.regular,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
  },
  bodySm: {
    fontFamily: FONT_FAMILIES.regular,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
  },
  labelLg: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 18,
  },
  labelMd: {
    fontFamily: FONT_FAMILIES.medium,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
  },
  labelSm: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
  monoLg: {
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  monoMd: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    fontFamily: FONT_FAMILIES.medium,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
};
