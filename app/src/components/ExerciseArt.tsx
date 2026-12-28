import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Dumbbell } from 'lucide-react-native';
import { COLORS, RADII, useThemeColors } from '../theme';

interface ArtEntry {
  viewBox: string;
  frames: string[];
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
const ART_MAP = require('../data/exerciseArt.json') as Record<string, ArtEntry>;

/**
 * Animated vector exercise demo ported from GymMane's assets/art/*.txt
 * Uses tight per-exercise union viewBox bounds, radial spotlight,
 * champagne-gold gradient fill, and subtle onion-skin motion trail.
 */
export function ExerciseArt({
  slug,
  height = 210,
  live = true,
  muted = false,
}: {
  slug?: string;
  height?: number;
  live?: boolean;
  muted?: boolean;
}) {
  const { accent } = useThemeColors();
  const activeColor = muted ? COLORS.softWhite : accent;
  const entry = slug ? ART_MAP[slug] : undefined;
  const frames = entry?.frames;
  const viewBox = entry?.viewBox || '0 0 1024 1024';

  const [frameIdx, setFrameIdx] = useState(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    setFrameIdx(0);
    if (!live || !frames || frames.length <= 1) return;

    const intervalMs = Math.max(95, Math.round(1400 / frames.length));
    const timer = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [slug, live, frames?.length]);

  useEffect(() => {
    if (!live) return;
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [live]);

  const stageMotion = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.018 }],
  }));

  if (!frames || frames.length === 0) {
    return (
      <View style={[styles.box, { height }]}>
        <Dumbbell size={40} color={COLORS.champagneGold} />
      </View>
    );
  }

  const prevIdx = (frameIdx - 1 + frames.length) % frames.length;

  return (
    <View style={[styles.box, { height }]}>
      {/* Ambient Radial Spotlight */}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <RadialGradient id="artSpot" cx="50%" cy="48%" rx="48%" ry="46%">
            <Stop offset="0%" stopColor={activeColor} stopOpacity={muted ? '0.04' : '0.12'} />
            <Stop offset="55%" stopColor="#141414" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#artSpot)" />
        <Ellipse cx="50%" cy="88%" rx="26%" ry="5%" fill="rgba(0, 0, 0, 0.35)" />
      </Svg>

      {/* Centered, Tightly Bounded Animated Vector Figure */}
      <Animated.View style={[{ width: '100%', height: '100%' }, stageMotion]}>
        <Svg width="100%" height="100%" viewBox={viewBox} preserveAspectRatio="xMidYMid meet">
          <Defs>
            <SvgLinearGradient id="artGoldGrad" x1="0" y1="0" x2="0.6" y2="1">
              <Stop offset="0%" stopColor={activeColor} />
              <Stop offset="100%" stopColor={activeColor} stopOpacity="0.78" />
            </SvgLinearGradient>
          </Defs>

          {live && frames.length > 1 && (
            <Path
              d={frames[prevIdx]}
              fill={activeColor}
              fillOpacity={0.14}
              fillRule="evenodd"
            />
          )}

          <Path
            d={frames[frameIdx] || frames[0]}
            fill="url(#artGoldGrad)"
            stroke={muted ? 'rgba(247,249,251,0.2)' : 'rgba(255, 248, 220, 0.35)'}
            strokeWidth={0.8}
            fillRule="evenodd"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    borderRadius: RADII.md,
    backgroundColor: COLORS.abyssalTeal,
    borderWidth: 1,
    borderColor: COLORS.glassBorderTopLeft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 12,
  },
});
