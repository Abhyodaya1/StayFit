import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { COLORS, RADII, TYPOGRAPHY } from '../theme';
import { GlassPill } from './glass';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const BODY_PATHS = require('../data/bodySvgPaths.json') as {
  viewBox: string;
  baseMain: string[];
  baseLite: string[];
  muscleFills: Record<string, string[]>;
};

export type MuscleGroup = 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'back' | 'core' | 'legs';

// Map GymMane's 14 detailed anatomical keys to our 7 selectable MuscleGroups
const ANATOMY_MAP: { svgKey: string; group: MuscleGroup }[] = [
  { svgKey: 'chest', group: 'chest' },
  { svgKey: 'shoulders', group: 'shoulders' },
  { svgKey: 'biceps', group: 'biceps' },
  { svgKey: 'forearm', group: 'biceps' },
  { svgKey: 'triceps', group: 'triceps' },
  { svgKey: 'trapezius', group: 'back' },
  { svgKey: 'back', group: 'back' },
  { svgKey: 'lowerback', group: 'back' },
  { svgKey: 'abdomen', group: 'core' },
  { svgKey: 'obliques', group: 'core' },
  { svgKey: 'quads', group: 'legs' },
  { svgKey: 'hamstrings', group: 'legs' },
  { svgKey: 'glutes', group: 'legs' },
  { svgKey: 'calves', group: 'legs' },
];

export function BodyMap({
  selected,
  onToggleMuscle,
  interactive = false,
  height = 280,
}: {
  selected: MuscleGroup[];
  onToggleMuscle?: (m: MuscleGroup) => void;
  interactive?: boolean;
  height?: number;
}) {
  const has = (m: MuscleGroup) => selected.includes(m);

  // 3D breathing + interactive tilt
  const breath = useSharedValue(0);
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  useEffect(() => {
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, []);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      tiltY.value = Math.max(-14, Math.min(14, e.translationX * 0.14));
      tiltX.value = Math.max(-8, Math.min(8, -e.translationY * 0.1));
    })
    .onEnd(() => {
      tiltX.value = withSpring(0, { damping: 14, stiffness: 120 });
      tiltY.value = withSpring(0, { damping: 14, stiffness: 120 });
    });

  const body3DStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateY: -breath.value * 3 },
      { rotateX: `${tiltX.value}deg` },
      { rotateY: `${tiltY.value}deg` },
    ],
  }));

  const handlePress = (m: MuscleGroup) => {
    if (!interactive || !onToggleMuscle) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onToggleMuscle(m);
  };

  return (
    <View style={styles.container}>
      <GestureDetector gesture={pan}>
        <View style={[styles.stage, { height }]}>
          {/* Ambient 3D Rim Glow Behind Figure */}
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <RadialGradient id="rimGlow" cx="50%" cy="46%" rx="48%" ry="46%">
                <Stop offset="0%" stopColor={COLORS.champagneGold} stopOpacity="0.14" />
                <Stop offset="55%" stopColor="#0B3B3B" stopOpacity="0.22" />
                <Stop offset="100%" stopColor={COLORS.abyssalTeal} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#rimGlow)" />
          </Svg>

          <Animated.View style={[{ width: '100%', height: '100%' }, body3DStyle]}>
            <Svg width="100%" height="100%" viewBox={BODY_PATHS.viewBox} preserveAspectRatio="xMidYMid meet">
              <Defs>
                {/* 3D Sculpted Teal Base Gradient */}
                <SvgLinearGradient id="sculptBase" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor="#1B4845" />
                  <Stop offset="55%" stopColor="#0F2D2B" />
                  <Stop offset="100%" stopColor="#071B1A" />
                </SvgLinearGradient>
                {/* 3D Emissive Champagne Gold Muscle Gradient */}
                <SvgLinearGradient id="goldMuscle" x1="0" y1="0" x2="0.8" y2="1">
                  <Stop offset="0%" stopColor="#F5EED0" />
                  <Stop offset="50%" stopColor="#E4DCAD" />
                  <Stop offset="100%" stopColor="#B8AE78" />
                </SvgLinearGradient>
                {/* Unselected Muscle Satin Dark */}
                <SvgLinearGradient id="satinIdle" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor="#1D4441" stopOpacity="0.85" />
                  <Stop offset="100%" stopColor="#0C2422" stopOpacity="0.95" />
                </SvgLinearGradient>
              </Defs>

              {/* Base Silhouette & Rim Outline */}
              {BODY_PATHS.baseLite.map((d, i) => (
                <Path
                  key={`lite-${i}`}
                  d={d}
                  fill="url(#sculptBase)"
                  stroke="rgba(228, 220, 173, 0.28)"
                  strokeWidth={1.1}
                />
              ))}
              {BODY_PATHS.baseMain.map((d, i) => (
                <Path
                  key={`main-${i}`}
                  d={d}
                  fill="#133432"
                  stroke="rgba(238, 238, 238, 0.22)"
                  strokeWidth={0.9}
                />
              ))}

              {/* Interactive Anatomical Muscle Groups */}
              {ANATOMY_MAP.map(({ svgKey, group }) => {
                const paths = BODY_PATHS.muscleFills[svgKey] || [];
                const active = has(group);
                return paths.map((d, idx) => (
                  <Path
                    key={`${svgKey}-${idx}`}
                    d={d}
                    fill={active ? 'url(#goldMuscle)' : 'url(#satinIdle)'}
                    stroke={active ? '#FFF7D6' : 'rgba(228, 220, 173, 0.16)'}
                    strokeWidth={active ? 1.0 : 0.6}
                    onPress={() => handlePress(group)}
                  />
                ));
              })}
            </Svg>
          </Animated.View>

          {interactive && (
            <View style={styles.hintBadge} pointerEvents="none">
              <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>
                Tap muscle · Drag to tilt 3D
              </Text>
            </View>
          )}
        </View>
      </GestureDetector>

      {interactive && (
        <View style={styles.chipRow}>
          {(['chest', 'back', 'legs', 'shoulders', 'biceps', 'triceps', 'core'] as MuscleGroup[]).map((m) => (
            <GlassPill
              key={m}
              label={m.charAt(0).toUpperCase() + m.slice(1)}
              active={has(m)}
              onPress={() => handlePress(m)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  stage: {
    width: '100%',
    borderRadius: RADII.md,
    backgroundColor: COLORS.abyssalTeal,
    borderWidth: 1,
    borderColor: COLORS.glassBorderTopLeft,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hintBadge: {
    position: 'absolute',
    bottom: 8,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(6, 33, 33, 0.78)',
    borderWidth: 1,
    borderColor: COLORS.neutralBorder,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
