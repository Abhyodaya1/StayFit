import { TextStyle } from 'react-native';

export const FONT_FAMILIES = {
  spaceGroteskSemiBold: 'SpaceGrotesk_600SemiBold',
  spaceGroteskBold: 'SpaceGrotesk_700Bold',
  interRegular: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemiBold: 'Inter_600SemiBold',
  jetbrainsMedium: 'JetBrainsMono_500Medium',
  jetbrainsSemiBold: 'JetBrainsMono_600SemiBold',
  jetbrainsBold: 'JetBrainsMono_700Bold',
} as const;

export function resolveFontFamily(choice: string, bold = false): string {
  switch (choice) {
    case 'Space Grotesk':
      return bold ? FONT_FAMILIES.spaceGroteskBold : FONT_FAMILIES.spaceGroteskSemiBold;
    case 'JetBrains Mono':
      return bold ? FONT_FAMILIES.jetbrainsBold : FONT_FAMILIES.jetbrainsMedium;
    case 'Plus Jakarta Sans':
      return bold ? FONT_FAMILIES.interSemiBold : FONT_FAMILIES.interMedium;
    case 'DM Sans':
      return bold ? FONT_FAMILIES.interMedium : FONT_FAMILIES.interRegular;
    case 'Poppins':
      return bold ? FONT_FAMILIES.spaceGroteskBold : FONT_FAMILIES.interSemiBold;
    case 'Nunito':
      return bold ? FONT_FAMILIES.interSemiBold : FONT_FAMILIES.interRegular;
    case 'Rubik':
      return bold ? FONT_FAMILIES.spaceGroteskSemiBold : FONT_FAMILIES.interMedium;
    case 'Oswald':
      return bold ? FONT_FAMILIES.spaceGroteskBold : FONT_FAMILIES.spaceGroteskSemiBold;
    case 'Russo One':
      return FONT_FAMILIES.spaceGroteskBold;
    case 'Inter':
    default:
      return bold ? FONT_FAMILIES.interSemiBold : FONT_FAMILIES.interRegular;
  }
}

export const TYPOGRAPHY: Record<string, TextStyle> = {
  displayLg: {
    fontFamily: FONT_FAMILIES.spaceGroteskBold,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.0,
  },
  displayLgMobile: {
    fontFamily: FONT_FAMILIES.spaceGroteskBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  headlineLg: {
    fontFamily: FONT_FAMILIES.spaceGroteskSemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  headlineMd: {
    fontFamily: FONT_FAMILIES.spaceGroteskSemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  titleLg: {
    fontFamily: FONT_FAMILIES.spaceGroteskSemiBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  titleMd: {
    fontFamily: FONT_FAMILIES.interSemiBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  bodyLg: {
    fontFamily: FONT_FAMILIES.interRegular,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: FONT_FAMILIES.interRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodySm: {
    fontFamily: FONT_FAMILIES.interRegular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  labelLg: {
    fontFamily: FONT_FAMILIES.spaceGroteskSemiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  labelMd: {
    fontFamily: FONT_FAMILIES.interMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  labelSm: {
    fontFamily: FONT_FAMILIES.interMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
  },
  monoLg: {
    fontFamily: FONT_FAMILIES.jetbrainsBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  },
  monoMd: {
    fontFamily: FONT_FAMILIES.jetbrainsSemiBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    fontFamily: FONT_FAMILIES.jetbrainsMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
};
