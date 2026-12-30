import React, { useEffect, useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const PATH_LENGTH = 28;

interface CheckmarkDrawProps {
  checked: boolean;
  size?: number;
  color: string;
  strokeWidth?: number;
}

/**
 * Self-Drawing Checkmark + Settle Drop.
 * Draws the SVG checkmark via strokeDashoffset (~240ms) on the UI thread,
 * followed by a crisp vertical drop-and-settle micro-bounce and light success haptic.
 * Respects useReducedMotion().
 */
export function CheckmarkDraw({
  checked,
  size = 16,
  color,
  strokeWidth = 2.6,
}: CheckmarkDrawProps) {
  const reducedMotion = useReducedMotion();
  const prevChecked = useRef(checked);
  const dashOffset = useSharedValue(checked ? 0 : PATH_LENGTH);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(checked ? 1 : 0.8);

  const fireSuccessHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      dashOffset.value = checked ? 0 : PATH_LENGTH;
      translateY.value = 0;
      scale.value = checked ? 1 : 0.8;
      prevChecked.current = checked;
      return;
    }

    if (checked) {
      if (!prevChecked.current) {
        scheduleOnRN(fireSuccessHaptic);
      }
      dashOffset.value = PATH_LENGTH;
      dashOffset.value = withTiming(0, {
        duration: 240,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withDelay(
        180,
        withSequence(
          withTiming(-3, { duration: 70 }),
          withSpring(0, { damping: 14, stiffness: 280 })
        )
      );
      scale.value = withDelay(
        180,
        withSpring(1, { damping: 12, stiffness: 260 })
      );
    } else {
      dashOffset.value = withTiming(PATH_LENGTH, { duration: 140 });
      scale.value = 0.8;
      translateY.value = 0;
    }
    prevChecked.current = checked;
  }, [checked, reducedMotion, dashOffset, translateY, scale]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: dashOffset.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: checked ? 1 : 0,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, containerStyle]}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <AnimatedPath
          d="M4.5 12.5 L9.5 17.5 L19.5 6.5"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${PATH_LENGTH} ${PATH_LENGTH}`}
          animatedProps={animatedProps}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
