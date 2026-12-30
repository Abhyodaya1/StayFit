import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, RADII, useThemeColors } from '../../theme';

export type GlassVariant = 'resting' | 'elevated' | 'neutral' | 'lavender';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * Radius 24 dark cards (#1C1822) or Lavender (#D9C8FF) secondary highlight cards.
 * No heavy borders; soft 1px top-left edge.
 */
export function GlassCard({ children, variant = 'resting', style }: GlassCardProps) {
  const colors = useThemeColors();

  const variantStyle: ViewStyle =
    variant === 'lavender'
      ? {
          backgroundColor: colors.lavender,
          borderColor: colors.lavender,
        }
      : variant === 'elevated'
      ? {
          backgroundColor: colors.card,
          borderColor: colors.elevatedEdge,
        }
      : variant === 'neutral'
      ? {
          backgroundColor: colors.glassNeutral,
          borderColor: COLORS.neutralBorder,
          borderRadius: RADII.md,
        }
      : {
          backgroundColor: colors.card,
          borderColor: colors.softEdge,
        };

  return <View style={[styles.base, variantStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
