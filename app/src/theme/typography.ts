import { TextStyle } from 'react-native';

export const FONT_FAMILIES = {
  headingBold: 'BricolageGrotesque_700Bold',
  bodyRegular: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemiBold: 'InstrumentSans_600SemiBold',
  monoMedium: 'JetBrainsMono_500Medium',
  monoSemiBold: 'JetBrainsMono_600SemiBold',
  monoBold: 'JetBrainsMono_700Bold',

  // Compatibility aliases
  spaceGroteskSemiBold: 'BricolageGrotesque_700Bold',
  spaceGroteskBold: 'BricolageGrotesque_700Bold',
  interRegular: 'InstrumentSans_400Regular',
  interMedium: 'InstrumentSans_500Medium',
  interSemiBold: 'InstrumentSans_600SemiBold',
  jetbrainsMedium: 'JetBrainsMono_500Medium',
  jetbrainsSemiBold: 'JetBrainsMono_600SemiBold',
  jetbrainsBold: 'JetBrainsMono_700Bold',
} as const;

export function resolveFontFamily(choice: string, bold = false): string {
  switch (choice) {
    case 'Space Grotesk':
    case 'Poppins':
    case 'Oswald':
    case 'Russo One':
    case 'Bricolage Grotesque':
      return FONT_FAMILIES.headingBold;
    case 'JetBrains Mono':
      return bold ? FONT_FAMILIES.monoBold : FONT_FAMILIES.monoMedium;
    case 'Plus Jakarta Sans':
    case 'Rubik':
      return bold ? FONT_FAMILIES.bodySemiBold : FONT_FAMILIES.bodyMedium;
    case 'DM Sans':
    case 'Nunito':
    case 'Inter':
    case 'Instrument Sans':
    default:
      return bold ? FONT_FAMILIES.bodySemiBold : FONT_FAMILIES.bodyRegular;
  }
}

/**
 * Type scale strictly aligned to: 12, 14, 16, 20, 28, 36
 */
export const TYPOGRAPHY: Record<string, TextStyle> = {
  displayLg: {
    fontFamily: FONT_FAMILIES.headingBold,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.9,
  },
  displayLgMobile: {
    fontFamily: FONT_FAMILIES.headingBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  headlineLg: {
    fontFamily: FONT_FAMILIES.headingBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  headlineMd: {
    fontFamily: FONT_FAMILIES.headingBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  titleLg: {
    fontFamily: FONT_FAMILIES.headingBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  titleMd: {
    fontFamily: FONT_FAMILIES.bodySemiBold,
    fontSize: 16,
    lineHeight: 22,
  },
  bodyLg: {
    fontFamily: FONT_FAMILIES.bodyRegular,
    fontSize: 16,
    lineHeight: 22,
  },
  bodyMd: {
    fontFamily: FONT_FAMILIES.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
  },
  bodySm: {
    fontFamily: FONT_FAMILIES.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  labelLg: {
    fontFamily: FONT_FAMILIES.bodySemiBold,
    fontSize: 14,
    lineHeight: 18,
  },
  labelMd: {
    fontFamily: FONT_FAMILIES.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  labelSm: {
    fontFamily: FONT_FAMILIES.bodySemiBold,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
  monoLg: {
    fontFamily: FONT_FAMILIES.monoBold,
    fontSize: 20,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  monoMd: {
    fontFamily: FONT_FAMILIES.monoSemiBold,
    fontSize: 16,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    fontFamily: FONT_FAMILIES.monoMedium,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
};
