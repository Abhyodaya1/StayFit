import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useThemeColors } from '../../theme/colors';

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
 * - Web / fallback: translucent #1C1822 surface
 */
export function GlassSurface({
  children,
  style,
  intensity = 28,
  tintColor,
}: GlassSurfaceProps) {
  const colors = useThemeColors();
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
        intensity={intensity}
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
          backdropFilter: 'blur(24px)',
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
    borderWidth: 1,
    overflow: 'hidden',
  },
});
