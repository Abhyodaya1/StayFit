import { useWindowDimensions } from 'react-native';

const BASE_WIDTH = 390;

/**
 * Responsive layout hook for 360px, 390px, and 430px+ mobile viewports.
 * Avoids hardcoded screen widths/heights per Quality Gate §8.
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 375; // 360px class devices
  const isWide = width >= 420; // 430px+ devices

  const scale = (size: number) => {
    const factor = Math.min(1.12, Math.max(0.88, width / BASE_WIDTH));
    return Math.round(size * factor);
  };

  const pagePadding = isCompact ? 14 : 18;
  const cardPadding = isCompact ? 14 : 16;
  const cardGap = isCompact ? 12 : 14;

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

export const RADII = {
  xs: 6,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  pill: 9999,
} as const;
