import { useAppStore } from '../store/useAppStore';

/**
 * Lime / Orchid / Lavender / Deep Purple on Pure OLED Black (#000000) + Dark Cards (#1C1822)
 * - 60% Base: #000000 Background, #1C1822 Dark Cards
 * - 30% Structure: #F7F9FB Text, #939393 Secondary
 * - 10% Accents:
 *   - #C8F542 Lime: main focus, XP, active tab, primary button (one per section)
 *   - #E86BE0 Orchid: streaks, Cheer/Yoke, level up
 *   - #D9C8FF Lavender: stats and secondary cards
 *   - #2A0750 Deep Purple: text & icons on lime, orchid, and lavender
 * - Zero-Red Rule: missed/rest days remain calm neutral
 */
export const COLORS = {
  // Core Palette
  bg: '#000000',
  card: '#1C1822',
  text: '#F7F9FB',
  mutedText: '#939393',
  lime: '#C8F542',
  orchid: '#E86BE0',
  lavender: '#D9C8FF',
  deepPurple: '#2A0750',

  // Compatibility aliases (so un-restyled screens inherit the new palette cleanly)
  abyssalTeal: '#000000',
  charcoalOlive: '#1C1822',
  champagneGold: '#C8F542',
  softWhite: '#F7F9FB',

  // Glass & Surfaces (Layered Translucency, Zero Heavy Borders)
  deepTealContainer: 'rgba(28, 24, 34, 0.78)',
  glassResting: 'rgba(28, 24, 34, 0.72)',
  glassElevated: 'rgba(38, 33, 48, 0.84)',
  glassActiveTab: 'rgba(247, 249, 251, 0.14)',
  glassBlankNeutral: 'rgba(247, 249, 251, 0.045)',
  glassPill: 'rgba(28, 24, 34, 0.68)',
  glassFallback: 'rgba(24, 21, 30, 0.84)',

  // Razor-thin specular edges only where needed
  glassBorderTopLeft: 'rgba(255, 255, 255, 0.10)',
  glassBorderBottomRight: 'rgba(255, 255, 255, 0.03)',
  glassBorderResting: 'rgba(255, 255, 255, 0.08)',
  glassBorderElevated: 'rgba(255, 255, 255, 0.10)',
  pillBorder: 'rgba(255, 255, 255, 0.08)',
  neutralBorder: 'rgba(255, 255, 255, 0.05)',
  blurIntensity: 32,
} as const;

export const THEME_PRESETS = {
  Lime: { bgColor: '#000000', textColor: '#F7F9FB', accentColor: '#C8F542' },
  Volt: { bgColor: '#000000', textColor: '#F7F9FB', accentColor: '#FCE554' },
  Champagne: { bgColor: '#060B0B', textColor: '#F7F9FB', accentColor: '#E4DCAD' },
  Monochrome: { bgColor: '#000000', textColor: '#F7F9FB', accentColor: '#F7F9FB' },
  'Signal Mint': { bgColor: '#020807', textColor: '#F7F9FB', accentColor: '#4ADE80' },
} as const;

/**
 * Returns #2A0750 (Deep Purple) or #FFFFFF for crisp contrast over custom accents.
 */
export function getContrastText(hex?: string | null): string {
  if (!hex || typeof hex !== 'string') return COLORS.deepPurple;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return COLORS.deepPurple;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.45 ? COLORS.deepPurple : '#FFFFFF';
}

export function useThemeColors() {
  const appearance = useAppStore((s) => s.appearance);
  const lime = appearance.limeColor || appearance.accentColor || COLORS.lime;
  const orchid = appearance.orchidColor || COLORS.orchid;
  const lavender = appearance.lavenderColor || COLORS.lavender;
  const deepPurple = appearance.deepPurpleColor || COLORS.deepPurple;
  const bg = appearance.bgColor || COLORS.bg;
  const text = appearance.textColor || COLORS.text;
  return {
    bg,
    card: COLORS.card,
    text,
    muted: COLORS.mutedText,
    accent: lime,
    lime,
    orchid,
    lavender,
    deepPurple,
    onAccent: getContrastText(lime),
    onLime: getContrastText(lime),
    onOrchid: getContrastText(orchid),
    onLavender: getContrastText(lavender),
    glassResting: COLORS.glassResting,
    glassElevated: COLORS.glassElevated,
    glassActiveTab: COLORS.glassActiveTab,
    glassNeutral: COLORS.glassBlankNeutral,
    glassPill: COLORS.glassPill,
    glassFallback: COLORS.glassFallback,
    softEdge: COLORS.glassBorderResting,
    elevatedEdge: COLORS.glassBorderElevated,
    blurIntensity: COLORS.blurIntensity,
  };
}
