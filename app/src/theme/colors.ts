import { useAppStore } from '../store/useAppStore';

/**
 * Central Design Tokens for Crew
 * - Background: #0E1012 | Surface: #181B1F | Raised: #22262B
 * - Text: #F4F1EA | Muted: #9A9FA8
 * - Accent Gradient: #FF6A3D -> #FF3D6E (horizontal), #0E1012 text/icons on gradient
 * - Zero-Red Rule: missed/rest days remain calm neutral
 */
export const COLORS = {
  // Core Surface & Text
  bg: '#0E1012',
  surface: '#181B1F',
  raisedSurface: '#22262B',
  card: '#181B1F',
  text: '#F4F1EA',
  mutedText: '#9A9FA8',

  // Horizontal Accent Gradient
  accentStart: '#FF6A3D',
  accentEnd: '#FF3D6E',
  onGradient: '#0E1012',

  // Semantic accents mapped cleanly to the token system
  lime: '#FF6A3D',
  orchid: '#FF3D6E',
  lavender: '#F4F1EA',
  deepPurple: '#0E1012',

  // Compatibility aliases
  abyssalTeal: '#0E1012',
  charcoalOlive: '#181B1F',
  champagneGold: '#FF6A3D',
  softWhite: '#F4F1EA',

  // Progress-only Lime & Hero Dark Scrim
  progressLime: '#C8F542',
  onProgressLime: '#0E1012',
  heroScrimTop: 'rgba(14, 16, 18, 0.16)',
  heroScrimBottom: 'rgba(14, 16, 18, 0.78)',

  // Surface luminance & Glass Fallbacks
  cardTopLuminance: 'rgba(244, 241, 234, 0.045)',
  cardBottomLuminance: 'rgba(14, 16, 18, 0.00)',
  glassResting: '#181B1F',
  glassElevated: '#22262B',
  glassActiveTab: 'rgba(255, 106, 61, 0.16)',
  glassBlankNeutral: 'rgba(244, 241, 234, 0.05)',
  glassPill: '#22262B',
  glassFallback: 'rgba(24, 27, 31, 0.82)',
  headerGlowStart: 'rgba(255, 106, 61, 0.22)',
  headerGlowEnd: 'rgba(255, 61, 110, 0.00)',

  // Specular highlights (used only on glass layers, never on solid cards)
  glassBorderTopLeft: 'rgba(244, 241, 234, 0.10)',
  glassBorderBottomRight: 'rgba(244, 241, 234, 0.02)',
  glassBorderResting: 'rgba(244, 241, 234, 0.08)',
  glassBorderElevated: 'rgba(244, 241, 234, 0.12)',
  pillBorder: 'rgba(244, 241, 234, 0.08)',
  neutralBorder: 'rgba(244, 241, 234, 0.06)',
  blurIntensity: 32,
} as const;

export const ACCENT_GRADIENT = {
  colors: [COLORS.accentStart, COLORS.accentEnd] as [string, string],
  start: { x: 0, y: 0.5 },
  end: { x: 1, y: 0.5 },
} as const;

export const THEME_PRESETS = {
  Lime: { bgColor: '#0E1012', textColor: '#F4F1EA', accentColor: '#FF6A3D' },
  Volt: { bgColor: '#0E1012', textColor: '#F4F1EA', accentColor: '#FCE554' },
  Champagne: { bgColor: '#0E1012', textColor: '#F4F1EA', accentColor: '#E4DCAD' },
  Monochrome: { bgColor: '#0E1012', textColor: '#F4F1EA', accentColor: '#F4F1EA' },
  'Signal Mint': { bgColor: '#0E1012', textColor: '#F4F1EA', accentColor: '#4ADE80' },
} as const;

export function getContrastText(hex?: string | null): string {
  if (!hex || typeof hex !== 'string') return COLORS.onGradient;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return COLORS.onGradient;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.42 ? '#0E1012' : '#F4F1EA';
}

export function useThemeColors() {
  const appearance = useAppStore((s) => s.appearance);
  const accentStart = appearance.limeColor || appearance.accentColor || COLORS.accentStart;
  const accentEnd = appearance.orchidColor || COLORS.accentEnd;
  const bg = appearance.bgColor || COLORS.bg;
  const text = appearance.textColor || COLORS.text;
  return {
    bg,
    surface: COLORS.surface,
    raisedSurface: COLORS.raisedSurface,
    card: COLORS.surface,
    text,
    muted: COLORS.mutedText,
    accentStart,
    accentEnd,
    onGradient: COLORS.onGradient,
    accent: accentStart,
    lime: accentStart,
    orchid: accentEnd,
    lavender: COLORS.lavender,
    deepPurple: COLORS.onGradient,
    onAccent: getContrastText(accentStart),
    onLime: getContrastText(accentStart),
    onOrchid: COLORS.onGradient,
    onLavender: COLORS.onGradient,
    progressLime: COLORS.progressLime,
    onProgressLime: COLORS.onProgressLime,
    heroScrimTop: COLORS.heroScrimTop,
    heroScrimBottom: COLORS.heroScrimBottom,
    glassResting: COLORS.surface,
    glassElevated: COLORS.raisedSurface,
    glassActiveTab: COLORS.glassActiveTab,
    glassNeutral: COLORS.glassBlankNeutral,
    glassPill: COLORS.raisedSurface,
    glassFallback: COLORS.glassFallback,
    softEdge: COLORS.glassBorderResting,
    elevatedEdge: COLORS.glassBorderElevated,
    blurIntensity: COLORS.blurIntensity,
  };
}
