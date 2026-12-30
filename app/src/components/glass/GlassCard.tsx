import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { RADII, useThemeColors } from '../../theme';

export type GlassVariant = 'resting' | 'elevated' | 'neutral' | 'lavender';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * Architectural rectangular glass cards (radius 10–12px).
 * Uses surface contrast and soft depth instead of heavy borders.
 */
export function GlassCard({ children, variant = 'resting', style }: GlassCardProps) {
  const colors = useThemeColors();

  const variantStyle: ViewStyle =
    variant === 'lavender'
      ? {
          backgroundColor: colors.lavender,
          borderWidth: 0,
        }
      : variant === 'elevated'
      ? {
          backgroundColor: colors.glassElevated,
          borderColor: colors.elevatedEdge,
          borderWidth: 0.75,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.35,
          shadowRadius: 16,
          elevation: 6,
        }
      : variant === 'neutral'
      ? {
          backgroundColor: colors.glassNeutral,
          borderWidth: 0,
          borderRadius: RADII.md,
        }
      : {
          backgroundColor: colors.glassResting,
          borderColor: colors.softEdge,
          borderWidth: 0.5,
        };

  return <View style={[styles.base, variantStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.xl,
    overflow: 'hidden',
  },
});
