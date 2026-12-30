import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { RADII, useThemeColors } from '../../theme';

let GlassViewComp: any = null;
let checkLiquidGlass: (() => boolean) | null = null;
let checkGlassApi: (() => boolean) | null = null;
try {
  // Optional iOS 26+ liquid glass
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require('expo-glass-effect');
  GlassViewComp = mod.GlassView;
  checkLiquidGlass = mod.isLiquidGlassAvailable;
  checkGlassApi = mod.isGlassEffectAPIAvailable;
} catch {
  GlassViewComp = null;
  checkLiquidGlass = null;
  checkGlassApi = null;
}

interface GlassSurfaceProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tintColor?: string;
}

/**
 * Floating glass layer (tab bar, sheets, header buttons):
 * - Reduce Transparency: solid #181B1F
 * - iOS 26+: GlassView (after checking isLiquidGlassAvailable() & isGlassEffectAPIAvailable())
 * - Older iOS & Android: BlurView
 * - Web: translucent surface fallback
 * Never sets opacity < 1 on GlassView.
 */
export function GlassSurface({
  children,
  style,
  intensity,
  tintColor,
}: GlassSurfaceProps) {
  const colors = useThemeColors();
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then((val) => {
        if (mounted) setReduceTransparency(Boolean(val));
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', (val: boolean) => {
      setReduceTransparency(Boolean(val));
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  if (reduceTransparency) {
    return (
      <View
        style={[
          styles.base,
          { backgroundColor: colors.surface },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  const blurAmount = intensity ?? colors.blurIntensity;
  const canUseLiquidGlass =
    Platform.OS === 'ios' &&
    Boolean(GlassViewComp) &&
    typeof checkLiquidGlass === 'function' &&
    checkLiquidGlass() &&
    (typeof checkGlassApi !== 'function' || checkGlassApi());

  if (canUseLiquidGlass) {
    return (
      <GlassViewComp
        style={[styles.base, style]}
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
          { backgroundColor: colors.glassFallback },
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
          borderWidth: 0.5,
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
    borderRadius: RADII.sheet,
    overflow: 'hidden',
  },
});
