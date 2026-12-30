import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
} from 'react-native-reanimated';
import Svg, { Defs, Line, RadialGradient, Rect, Stop } from 'react-native-svg';
import { COLORS, useThemeColors } from '../theme/colors';

interface AmbientLinesBackgroundProps {
  scrollY?: SharedValue<number>;
}

/**
 * Scroll-reactive minimalist architectural scaling-line background.
 * - Anchored near the top behind the #101A10 radial glow.
 * - Driven on the UI thread via Reanimated SharedValue<number>.
 * - As scrollY goes 0 -> 320px: scales 1.0 -> 1.08 with upward parallax,
 *   fades lines 1 -> 0, and cross-fades a #101A10 + faint #B7FF00 glow veil
 *   so the lines evaporate into color.
 * - Respects useReducedMotion().
 */
export function AmbientLinesBackground({ scrollY }: AmbientLinesBackgroundProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();

  const linesStyle = useAnimatedStyle(() => {
    if (reducedMotion || !scrollY) {
      return {
        opacity: 1,
        transform: [{ scale: 1 }, { translateY: 0 }],
      };
    }
    const y = scrollY.value;
    return {
      opacity: interpolate(y, [0, 320], [1, 0], Extrapolation.CLAMP),
      transform: [
        { scale: interpolate(y, [0, 320], [1, 1.08], Extrapolation.CLAMP) },
        { translateY: interpolate(y, [0, 320], [0, -24], Extrapolation.CLAMP) },
      ],
    };
  });

  const veilStyle = useAnimatedStyle(() => {
    if (reducedMotion || !scrollY) {
      return { opacity: 0 };
    }
    return {
      opacity: interpolate(scrollY.value, [0, 320], [0, 1], Extrapolation.CLAMP),
    };
  });

  return (
    <View pointerEvents="none" style={styles.container}>
      {/* Base top #101A10 radial glow */}
      <Svg width="100%" height={300} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="topGreenGlow" cx="50%" cy="0%" rx="78%" ry="88%">
            <Stop offset="0%" stopColor={colors.topGlow} stopOpacity="1" />
            <Stop offset="55%" stopColor={colors.topGlow} stopOpacity="0.45" />
            <Stop offset="100%" stopColor={colors.bg} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height={300} fill="url(#topGreenGlow)" />
      </Svg>

      {/* Ultra-thin (0.5-1px) architectural scaling lines */}
      <Animated.View style={[styles.layer, linesStyle]}>
        <Svg width="100%" height={300} viewBox="0 0 390 300" preserveAspectRatio="xMidYMin slice">
          {/* Vertical architectural tick & guide lines */}
          <Line x1="36" y1="0" x2="36" y2="210" stroke={colors.text} strokeOpacity="0.07" strokeWidth="0.75" />
          <Line x1="98" y1="16" x2="98" y2="176" stroke={colors.text} strokeOpacity="0.06" strokeWidth="0.5" />
          <Line x1="195" y1="0" x2="195" y2="245" stroke={colors.text} strokeOpacity="0.09" strokeWidth="0.75" />
          <Line x1="292" y1="16" x2="292" y2="176" stroke={colors.text} strokeOpacity="0.06" strokeWidth="0.5" />
          <Line x1="354" y1="0" x2="354" y2="210" stroke={colors.text} strokeOpacity="0.07" strokeWidth="0.75" />

          {/* Horizontal hairline datum lines */}
          <Line x1="16" y1="54" x2="374" y2="54" stroke={colors.text} strokeOpacity="0.06" strokeWidth="0.5" />
          <Line x1="48" y1="112" x2="342" y2="112" stroke={colors.text} strokeOpacity="0.08" strokeWidth="0.75" />
          <Line x1="84" y1="168" x2="306" y2="168" stroke={colors.text} strokeOpacity="0.06" strokeWidth="0.5" />

          {/* Subtle diagonal scaling vectors */}
          <Line x1="36" y1="54" x2="195" y2="168" stroke={colors.text} strokeOpacity="0.06" strokeWidth="0.5" />
          <Line x1="354" y1="54" x2="195" y2="168" stroke={colors.text} strokeOpacity="0.06" strokeWidth="0.5" />
          <Line x1="195" y1="0" x2="292" y2="112" stroke={colors.accent} strokeOpacity="0.11" strokeWidth="0.75" />
          <Line x1="195" y1="0" x2="98" y2="112" stroke={colors.accent} strokeOpacity="0.09" strokeWidth="0.75" />
        </Svg>
      </Animated.View>

      {/* Evaporating color veil on scroll (#101A10 + faint rgba(183, 255, 0, 0.08)) */}
      <Animated.View style={[styles.layer, veilStyle]}>
        <Svg width="100%" height={300}>
          <Defs>
            <RadialGradient id="evaporateVeil" cx="50%" cy="8%" rx="72%" ry="82%">
              <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.08" />
              <Stop offset="42%" stopColor={colors.topGlow} stopOpacity="0.88" />
              <Stop offset="100%" stopColor={colors.bg} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height={300} fill="url(#evaporateVeil)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    overflow: 'hidden',
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
});
