import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ZoomIn,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Flame, Sparkles } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Animated sweeping progress ring for Crew weekly goals & streaks.
 */
export function SweepingProgressRing({
  size = 60,
  strokeWidth = 3,
  progress = 0.66,
  color,
  children,
}: {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color: string;
  children?: React.ReactNode;
}) {
  const colors = useThemeColors();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const animProgress = useSharedValue(0);

  useEffect(() => {
    animProgress.value = withTiming(Math.max(0, Math.min(1, progress)), {
      duration: 750,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animProgress.value),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg
        width={size}
        height={size}
        style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.glassNeutral}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          fill="none"
        />
      </Svg>
      {children}
    </View>
  );
}

/**
 * Circular button that scales in one after another.
 */
export function ScaleInCircle({
  index = 0,
  children,
}: {
  index?: number;
  children: React.ReactNode;
}) {
  return (
    <Animated.View
      entering={ZoomIn.delay(60 + index * 55)
        .duration(320)
        .springify()
        .damping(16)}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Intense visual gamification burst (streak fire + floating particles + Cheer/Push + Level-Up)
 * Zero sound effects.
 */
export function GamificationBurst({
  visible,
  message,
  xp,
  isLevelUp = false,
}: {
  visible: boolean;
  message: string;
  xp: number;
  isLevelUp?: boolean;
}) {
  const colors = useThemeColors();
  const pulseScale = useSharedValue(0.8);
  const particleY = useSharedValue(0);
  const particleOpacity = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;
    pulseScale.value = withSequence(
      withSpring(1.06, { damping: 10, stiffness: 180 }),
      withSpring(1, { damping: 14, stiffness: 160 })
    );
    particleY.value = 0;
    particleOpacity.value = 1;
    particleY.value = withTiming(-26, { duration: 900, easing: Easing.out(Easing.quad) });
    particleOpacity.value = withDelay(350, withTiming(0, { duration: 550 }));
  }, [visible, message, xp]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const particlesStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: particleY.value }],
    opacity: particleOpacity.value,
  }));

  if (!visible) return null;

  const badgeBg = isLevelUp ? colors.orchid : colors.lime;
  const badgeFg = colors.deepPurple;

  return (
    <Animated.View entering={FadeInDown.duration(260)} style={styles.wrap}>
      <Animated.View
        style={[
          styles.banner,
          {
            backgroundColor: colors.card,
            borderColor: colors.orchid,
          },
          cardStyle,
        ]}
      >
        <View style={[styles.fireBadge, { backgroundColor: badgeBg }]}>
          {isLevelUp ? (
            <Sparkles size={15} color={badgeFg} />
          ) : (
            <Flame size={15} color={badgeFg} />
          )}
        </View>
        <Text style={[TYPOGRAPHY.labelMd, { color: colors.text, flex: 1 }]} numberOfLines={1}>
          {message}
        </Text>
        {xp > 0 && (
          <View style={[styles.xpPill, { backgroundColor: colors.lime }]}>
            <Text style={[TYPOGRAPHY.monoSm, { color: colors.deepPurple }]}>+{xp} XP</Text>
          </View>
        )}
      </Animated.View>

      {/* Particle Burst Dots (Lime, Orchid, Lavender) */}
      <Animated.View pointerEvents="none" style={[styles.particlesRow, particlesStyle]}>
        <View style={[styles.pDot, { backgroundColor: colors.lime }]} />
        <View style={[styles.pDotLg, { backgroundColor: colors.orchid }]} />
        <View style={[styles.pDot, { backgroundColor: colors.lavender }]} />
        <View style={[styles.pDotLg, { backgroundColor: colors.lime }]} />
        <View style={[styles.pDot, { backgroundColor: colors.orchid }]} />
      </Animated.View>
    </Animated.View>
  );
}

/**
 * Animated Streak Fire badge that pulses gently.
 */
export function StreakFirePulse({ children }: { children: React.ReactNode }) {
  const glow = useSharedValue(1);
  useEffect(() => {
    glow.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glow.value }],
  }));

  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  fireBadge: {
    width: 28,
    height: 28,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  particlesRow: {
    position: 'absolute',
    top: -6,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  pDot: { width: 5, height: 5, borderRadius: 3 },
  pDotLg: { width: 7, height: 7, borderRadius: 4 },
});
