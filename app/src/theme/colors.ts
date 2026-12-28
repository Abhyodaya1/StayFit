import { useAppStore } from '../store/useAppStore';

/**
 * 60-30-10 Borderless Fluid Glass Palette (Default: Volt)
 * - 60% Base: #000000 OLED Black
 * - 30% Structure: #F7F9FB / #939393
 * - 10% Accent: #FCE554 Volt Yellow
 * - Zero-Red Rule: missed/rest days remain calm frosted neutral
 */
export const COLORS = {
  // Core 60-30-10
  abyssalTeal: '#000000',
  charcoalOlive: '#000000',
  champagneGold: '#FCE554',
  softWhite: '#F7F9FB',
  mutedText: '#939393',

  // Supporting Borderless Glass Surfaces
  deepTealContainer: 'rgba(247, 249, 251, 0.08)',
  glassResting: 'rgba(247, 249, 251, 0.045)',
  glassElevated: 'rgba(247, 249, 251, 0.08)',
  glassBlankNeutral: 'rgba(247, 249, 251, 0.04)',
  glassPill: 'rgba(247, 249, 251, 0.06)',

  // Soft Edges (A4)
  glassBorderTopLeft: 'rgba(247, 249, 251, 0.14)',
  glassBorderBottomRight: 'rgba(238, 238, 238, 0.03)',
  glassBorderResting: 'rgba(238, 238, 238, 0.09)',
  glassBorderElevated: 'rgba(238, 238, 238, 0.12)',
  pillBorder: 'rgba(238, 238, 238, 0.09)',
  neutralBorder: 'rgba(238, 238, 238, 0.07)',
} as const;

export const THEME_PRESETS = {
  Volt: { bgColor: '#000000', textColor: '#F7F9FB', accentColor: '#FCE554' },
  Champagne: { bgColor: '#060B0B', textColor: '#F7F9FB', accentColor: '#E4DCAD' },
  Monochrome: { bgColor: '#000000', textColor: '#F7F9FB', accentColor: '#F7F9FB' },
  'Signal Mint': { bgColor: '#020807', textColor: '#F7F9FB', accentColor: '#4ADE80' },
} as const;

/**
 * Returns #000000 or #FFFFFF for high-contrast CTA text over any custom accent color.
 */
export function getContrastText(hex?: string | null): string {
  if (!hex || typeof hex !== 'string') return '#000000';
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#000000';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#000000' : '#FFFFFF';
}

export function useThemeColors() {
  const appearance = useAppStore((s) => s.appearance);
  const accent = appearance.accentColor || COLORS.champagneGold;
  const bg = appearance.bgColor || COLORS.abyssalTeal;
  const text = appearance.textColor || COLORS.softWhite;
  return {
    bg,
    text,
    muted: COLORS.mutedText,
    accent,
    onAccent: getContrastText(accent),
    glassResting: COLORS.glassResting,
    glassElevated: COLORS.glassElevated,
    glassNeutral: COLORS.glassBlankNeutral,
    glassPill: COLORS.glassPill,
    softEdge: COLORS.glassBorderResting,
  };
}
