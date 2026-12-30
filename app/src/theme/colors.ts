import { useAppStore } from '../store/useAppStore';

/**
 * Central Design Tokens for Crew — Dark-Green & Electric Lime Bento Glassmorphism
 * - App background: #050706
 * - Top radial glow: #101A10
 * - Card gradient surface: #0E1410 -> #151F16
 * - Electric lime accent: #B7FF00 (text & icons on lime ALWAYS #050706)
 * - Main text: #F4F7F2 | Secondary / muted text: #A4AEA5
 * - Zero-Red Rule: missed/rest days remain calm neutral
 */
export const COLORS = {
  // Exact Default Mode Palette
  bg: '#050706',
  topGlow: '#101A10',
  surface: '#0E1410',
  surfaceEnd: '#151F16',
  raisedSurface: '#151F16',
  card: '#0E1410',
  text: '#F4F7F2',
  mutedText: '#A4AEA5',

  // Electric Lime Accent & Contrast
  accent: '#B7FF00',
  accentStart: '#B7FF00',
  accentEnd: '#B7FF00',
  onLime: '#050706',
  onGradient: '#050706',
  lightTile: '#F4F7F2',
  onLightTile: '#050706',

  // Semantic accents mapped cleanly to the token system
  lime: '#B7FF00',
  orchid: '#B7FF00',
  lavender: '#F4F7F2',
  deepPurple: '#050706',

  // Compatibility aliases
  abyssalTeal: '#050706',
  charcoalOlive: '#0E1410',
  champagneGold: '#B7FF00',
  softWhite: '#F4F7F2',

  // Progress & Hero Scrim
  progressLime: '#B7FF00',
  onProgressLime: '#050706',
  heroScrimTop: 'rgba(5, 7, 6, 0.00)',
  heroScrimBottom: 'rgba(5, 7, 6, 0.00)',

  // Surface luminance & Glass Fallbacks
  cardTopLuminance: 'rgba(244, 247, 242, 0.04)',
  cardBottomLuminance: 'rgba(5, 7, 6, 0.00)',
  glassResting: '#0E1410',
  glassElevated: '#151F16',
  glassActiveTab: 'rgba(183, 255, 0, 0.16)',
  glassBlankNeutral: 'rgba(244, 247, 242, 0.05)',
  glassPill: 'rgba(14, 20, 16, 0.72)',
  glassFallback: 'rgba(14, 20, 16, 0.72)',
  headerGlowStart: 'rgba(16, 26, 16, 0.95)',
  headerGlowLime: 'rgba(183, 255, 0, 0.08)',
  headerGlowEnd: 'rgba(5, 7, 6, 0.00)',
  ambientLine: 'rgba(244, 247, 242, 0.09)',

  // Specular hairline edges (strictly on glass layers)
  glassBorderTopLeft: 'rgba(244, 247, 242, 0.10)',
  glassBorderBottomRight: 'rgba(244, 247, 242, 0.02)',
  glassBorderResting: 'rgba(244, 247, 242, 0.08)',
  glassBorderElevated: 'rgba(244, 247, 242, 0.12)',
  pillBorder: 'rgba(244, 247, 242, 0.08)',
  neutralBorder: 'rgba(244, 247, 242, 0.06)',
  blurIntensity: 32,
} as const;

export const ACCENT_GRADIENT = {
  colors: [COLORS.accentStart, COLORS.accentEnd] as [string, string],
  start: { x: 0, y: 0.5 },
  end: { x: 1, y: 0.5 },
} as const;

export const CARD_GRADIENT = {
  colors: [COLORS.surface, COLORS.surfaceEnd] as [string, string],
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
} as const;

export const THEME_PRESETS = {
  Lime: { bgColor: '#050706', textColor: '#F4F7F2', accentColor: '#B7FF00' },
  Volt: { bgColor: '#050706', textColor: '#F4F7F2', accentColor: '#FCE554' },
  Champagne: { bgColor: '#050706', textColor: '#F4F7F2', accentColor: '#E4DCAD' },
  Monochrome: { bgColor: '#050706', textColor: '#F4F7F2', accentColor: '#F4F7F2' },
  'Signal Mint': { bgColor: '#050706', textColor: '#F4F7F2', accentColor: '#4ADE80' },
} as const;

export function getContrastText(hex?: string | null): string {
  if (!hex || typeof hex !== 'string') return COLORS.onLime;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return COLORS.onLime;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.42 ? '#050706' : '#F4F7F2';
}

export function useThemeColors() {
  const appearance = useAppStore((s) => s.appearance);
  const accent = appearance.limeColor || appearance.accentColor || COLORS.accent;
  const bg = appearance.bgColor || COLORS.bg;
  const text = appearance.textColor || COLORS.text;
  const onAccent = getContrastText(accent);

  return {
    bg,
    topGlow: COLORS.topGlow,
    surface: COLORS.surface,
    surfaceEnd: COLORS.surfaceEnd,
    raisedSurface: COLORS.raisedSurface,
    card: COLORS.surface,
    text,
    muted: COLORS.mutedText,
    lightTile: COLORS.lightTile,
    onLightTile: COLORS.onLightTile,
    accentStart: accent,
    accentEnd: accent,
    onGradient: onAccent,
    accent,
    lime: accent,
    orchid: accent,
    lavender: COLORS.lavender,
    deepPurple: onAccent,
    onAccent,
    onLime: onAccent,
    onOrchid: onAccent,
    onLavender: COLORS.onLightTile,
    progressLime: accent,
    onProgressLime: onAccent,
    heroScrimTop: COLORS.heroScrimTop,
    heroScrimBottom: COLORS.heroScrimBottom,
    glassResting: COLORS.surface,
    glassElevated: COLORS.raisedSurface,
    glassActiveTab: COLORS.glassActiveTab,
    glassNeutral: COLORS.glassBlankNeutral,
    glassPill: COLORS.glassPill,
    glassFallback: COLORS.glassFallback,
    ambientLine: COLORS.ambientLine,
    softEdge: COLORS.glassBorderResting,
    elevatedEdge: COLORS.glassBorderElevated,
    blurIntensity: COLORS.blurIntensity,
  };
}
