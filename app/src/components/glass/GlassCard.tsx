import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADII, useThemeColors } from '../../theme';

export type GlassVariant = 'resting' | 'elevated' | 'neutral' | 'lavender';

interface GlassCardProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * Solid dark cards (#181B1F / #22262B) with faint top-to-bottom luminance gradient.
 * No explicit borders, no glass. Outer wrapper holds soft shadow; inner View clips.
 */
export function GlassCard({ children, variant = 'resting', style }: GlassCardProps) {
  const colors = useThemeColors();
  const isRaised = variant === 'elevated';
  const isNeutral = variant === 'neutral';
  const bg = isRaised
    ? colors.raisedSurface
    : isNeutral
    ? colors.glassNeutral
    : colors.surface;

  const shadowStyle: ViewStyle = isRaised
    ? {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.36,
        shadowRadius: 18,
        elevation: 6,
      }
    : {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.22,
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
    ...outerLayout
  } = flattened as ViewStyle;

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
  };

  return (
    <View style={[styles.outer, shadowStyle, outerLayout]}>
      <View style={[styles.inner, { backgroundColor: bg }, innerStyle]}>
        <LinearGradient
          pointerEvents="none"
          colors={[COLORS.cardTopLuminance, COLORS.cardBottomLuminance]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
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
