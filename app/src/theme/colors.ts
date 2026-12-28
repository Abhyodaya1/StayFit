/**
 * Smoked Glassmorphism — Exact 4-Color Palette & Supporting Tokens (AGENTS.md §4.1)
 * Zero-Red Rule: never use red for missed workouts, broken streaks, or errors.
 */
export const COLORS = {
  // Exact 4-Color Core
  abyssalTeal: '#062121',
  charcoalOlive: '#181810',
  champagneGold: '#E4DCAD',
  softWhite: '#EEEEEE',

  // Supporting Tokens
  mutedText: '#A8B0B0',
  deepTealContainer: '#0B3B3B',
  ambientGoldGlow: 'rgba(228, 220, 173, 0.10)',
  ambientTealGlow: 'rgba(11, 59, 59, 0.20)',
  dotGrid: 'rgba(238, 238, 238, 0.08)',

  // Glass Surfaces
  glassResting: 'rgba(238, 238, 238, 0.06)',
  glassElevated: 'rgba(238, 238, 238, 0.10)',
  glassBlankNeutral: 'rgba(238, 238, 238, 0.04)',
  glassPill: 'rgba(238, 238, 238, 0.07)',

  // Borders (top-left gold highlight fading to bottom-right subtle white)
  glassBorderTopLeft: 'rgba(228, 220, 173, 0.28)',
  glassBorderBottomRight: 'rgba(238, 238, 238, 0.04)',
  glassBorderResting: 'rgba(228, 220, 173, 0.20)',
  glassBorderElevated: 'rgba(228, 220, 173, 0.28)',
  pillBorder: 'rgba(238, 238, 238, 0.12)',
  neutralBorder: 'rgba(238, 238, 238, 0.08)',
} as const;
