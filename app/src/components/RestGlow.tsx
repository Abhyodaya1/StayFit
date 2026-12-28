import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, RADII } from '../theme';

/**
 * Port of GymMane's RestGlow: screen-edge pulsing #E4DCAD glow + haptic for loud gyms.
 */
export function RestGlow({ triggerCount }: { triggerCount: number }) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (triggerCount <= 0) return;
    opacity.value = withSequence(
      withTiming(0.95, { duration: 260, easing: Easing.out(Easing.quad) }),
      withTiming(0.15, { duration: 300 }),
      withTiming(0.95, { duration: 260, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 480 })
    );
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [triggerCount]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.glowBorder, animStyle]}
    />
  );
}

const styles = StyleSheet.create({
  glowBorder: {
    borderWidth: 6,
    borderColor: COLORS.champagneGold,
    borderRadius: RADII.xl,
    zIndex: 99,
  },
});
