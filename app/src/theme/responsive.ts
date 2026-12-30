import { useWindowDimensions } from 'react-native';

const BASE_WIDTH = 390;

/**
 * Spacing scale strictly aligned to: 4, 8, 12, 16, 24, 32
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/**
 * Radii strictly aligned to: cards 14, buttons 10, sheets 24
 */
export const RADII = {
  xs: 6,
  sm: 10,
  md: 10,
  lg: 14,
  xl: 14,
  sheet: 24,
  pill: 9999,
} as const;

/**
 * Responsive layout hook for 360px, 390px, and 430px+ mobile viewports.
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 375;
  const isWide = width >= 420;

  const scale = (size: number) => {
    const factor = Math.min(1.12, Math.max(0.88, width / BASE_WIDTH));
    return Math.round(size * factor);
  };

  const pagePadding = SPACING.lg; // 16
  const cardPadding = SPACING.lg; // 16
  const cardGap = SPACING.md; // 12

  return {
    width,
    height,
    isCompact,
    isWide,
    scale,
    pagePadding,
    cardPadding,
    cardGap,
  };
}
