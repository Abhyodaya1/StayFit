import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { RADII, useThemeColors } from '../../theme';

let GlassViewComp: any = null;
let checkLiquidGlass: (() => boolean) | null = null;
try {
  // Optional iOS 26+ liquid glass
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('expo-glass-effect');
  GlassViewComp = mod.GlassView;
  checkLiquidGlass = mod.isLiquidGlassAvailable;
} catch {
  GlassViewComp = null;
  checkLiquidGlass = null;
}

interface GlassSurfaceProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tintColor?: string;
}

/**
 * Cross-platform Liquid Glass surface:
 * - iOS 26+: expo-glass-effect (GlassView)
 * - Other iOS & Android: expo-blur (BlurView with experimentalBlurMethod="dimezisBlurView")
 * - Web / fallback: translucent surface with backdropFilter blur + razor-thin specular edge
 */
export function GlassSurface({
  children,
  style,
  intensity,
  tintColor,
}: GlassSurfaceProps) {
  const colors = useThemeColors();
  const blurAmount = intensity ?? colors.blurIntensity;
  const useLiquid =
    Platform.OS === 'ios' &&
    GlassViewComp &&
    typeof checkLiquidGlass === 'function' &&
    checkLiquidGlass();

  if (useLiquid) {
    return (
      <GlassViewComp
        style={[styles.base, { borderColor: colors.softEdge }, style]}
        glassEffectStyle="regular"
        tintColor={tintColor}
      >
        {children}
      </GlassViewComp>
    );
  }

  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    return (
      <BlurView
        intensity={blurAmount}
        tint="dark"
        experimentalBlurMethod="dimezisBlurView"
        style={[
          styles.base,
          {
            backgroundColor: colors.glassFallback,
            borderColor: colors.softEdge,
          },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: colors.glassFallback,
          borderColor: colors.softEdge,
          // @ts-ignore web backdropFilter
          backdropFilter: `blur(${blurAmount}px)`,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.xl,
    borderWidth: 0.75,
    overflow: 'hidden',
  },
});
