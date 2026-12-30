import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useThemeColors } from '../../theme/colors';

/**
 * #0E1012 background with one soft, static accent glow behind main screen headers
 * so floating glass surfaces have real depth to refract.
 */
export function GlassCanvas({
  children,
  pureBlack = false,
  showHeaderGlow = true,
}: {
  children: React.ReactNode;
  pureBlack?: boolean;
  showHeaderGlow?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <View style={[styles.root, { backgroundColor: pureBlack ? '#000000' : colors.bg }]}>
      {!pureBlack && showHeaderGlow && (
        <View pointerEvents="none" style={styles.glowWrap}>
          <Svg width="100%" height={220}>
            <Defs>
              <RadialGradient id="headerAccentGlow" cx="50%" cy="0%" rx="70%" ry="90%">
                <Stop offset="0%" stopColor={colors.accentStart} stopOpacity="0.22" />
                <Stop offset="45%" stopColor={colors.accentEnd} stopOpacity="0.10" />
                <Stop offset="100%" stopColor={colors.bg} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect width="100%" height={220} fill="url(#headerAccentGlow)" />
          </Svg>
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  glowWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
});
