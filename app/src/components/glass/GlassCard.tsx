import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, RADII } from '../../theme';

export type GlassVariant = 'resting' | 'elevated' | 'neutral';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * A4. Soft Borderless Glass Pass:
 * Resting rgba(247,249,251,0.045), Elevated 0.08, soft 1px rgba(238,238,238,0.09) edge.
 */
export function GlassCard({ children, variant = 'resting', style }: GlassCardProps) {
  const variantStyle =
    variant === 'elevated'
      ? styles.elevated
      : variant === 'neutral'
      ? styles.neutral
      : styles.resting;

  return <View style={[styles.base, variantStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  resting: {
    backgroundColor: COLORS.glassResting,
    borderColor: COLORS.glassBorderResting,
    borderTopColor: COLORS.glassBorderTopLeft,
    borderLeftColor: COLORS.glassBorderTopLeft,
    borderBottomColor: COLORS.glassBorderBottomRight,
    borderRightColor: COLORS.glassBorderBottomRight,
  },
  elevated: {
    backgroundColor: COLORS.glassElevated,
    borderColor: COLORS.glassBorderElevated,
    borderTopColor: COLORS.glassBorderTopLeft,
    borderLeftColor: COLORS.glassBorderTopLeft,
    borderBottomColor: COLORS.glassBorderBottomRight,
    borderRightColor: COLORS.glassBorderBottomRight,
  },
  neutral: {
    backgroundColor: COLORS.glassBlankNeutral,
    borderColor: COLORS.neutralBorder,
    borderRadius: RADII.md,
  },
});
