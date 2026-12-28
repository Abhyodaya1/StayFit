import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';
import { COLORS } from '../../theme';

/**
 * Smoked Glassmorphism Canvas:
 * - 135deg diagonal gradient from Deep Abyssal Teal (#062121) to Smoked Charcoal-Olive (#181810)
 * - Ambient radial glows (#E4DCAD at 10% and #0B3B3B at 20%)
 * - Subtle 24px micro-dot grid
 */
export function GlassCanvas({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.abyssalTeal, '#0B2320', COLORS.charcoalOlive]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="goldGlow" cx="85%" cy="14%" rx="45%" ry="38%">
              <Stop offset="0%" stopColor={COLORS.champagneGold} stopOpacity="0.11" />
              <Stop offset="100%" stopColor={COLORS.champagneGold} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="tealGlow" cx="15%" cy="48%" rx="50%" ry="42%">
              <Stop offset="0%" stopColor={COLORS.deepTealContainer} stopOpacity="0.22" />
              <Stop offset="100%" stopColor={COLORS.deepTealContainer} stopOpacity="0" />
            </RadialGradient>
            <Pattern id="microDotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <Circle cx="1" cy="1" r="1" fill={COLORS.dotGrid} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#goldGlow)" />
          <Rect width="100%" height="100%" fill="url(#tealGlow)" />
          <Rect width="100%" height="100%" fill="url(#microDotGrid)" />
        </Svg>
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.abyssalTeal,
  },
});
