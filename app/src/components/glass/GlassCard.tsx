import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RADII, useThemeColors } from '../../theme';

export type GlassVariant = 'resting' | 'elevated' | 'neutral' | 'lavender' | 'light';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * Bento cards:
 * - Dark cards use #0E1410 -> #151F16 vertical gradient + soft outer elevation shadow.
 * - Optional 'light' variant uses #F4F7F2 high-contrast surface.
 * - Outer shadow wrapper View + inner overflow: 'hidden' View. No heavy explicit borders.
 */
export function GlassCard({ children, variant = 'resting', style }: GlassCardProps) {
  const colors = useThemeColors();
  const isRaised = variant === 'elevated';
  const isNeutral = variant === 'neutral';
  const isLight = variant === 'light';

  const shadowStyle: ViewStyle = isRaised
    ? {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.38,
        shadowRadius: 18,
        elevation: 6,
      }
    : {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.24,
        shadowRadius: 10,
        elevation: 3,
      };

  const flattened = StyleSheet.flatten(style) || {};
  const {
    padding,
    paddingHorizontal,
    paddingVertical,
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    gap,
    flexDirection,
    alignItems,
    justifyContent,
    borderRadius,
    ...outerLayout
  } = flattened as ViewStyle;

  const radius = typeof borderRadius === 'number' ? borderRadius : RADII.lg;

  const innerStyle: ViewStyle = {
    padding,
    paddingHorizontal,
    paddingVertical,
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    gap,
    flexDirection,
    alignItems,
    justifyContent,
    borderRadius: radius,
  };

  return (
    <View style={[styles.outer, { borderRadius: radius }, shadowStyle, outerLayout]}>
      <View
        style={[
          styles.inner,
          {
            backgroundColor: isLight
              ? colors.lightTile
              : isNeutral
              ? colors.glassNeutral
              : colors.surface,
          },
          innerStyle,
        ]}
      >
        {!isLight && !isNeutral && (
          <LinearGradient
            pointerEvents="none"
            colors={[colors.surface, colors.surfaceEnd]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: RADII.lg,
  },
  inner: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
});
