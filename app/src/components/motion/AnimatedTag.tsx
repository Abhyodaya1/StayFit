import React from 'react';
import { Platform, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { RADII, SPACING, TYPOGRAPHY, useThemeColors } from '../../theme';

export type AnimatedTagVariant = 'dark' | 'light' | 'active';

interface AnimatedTagProps {
  label: string;
  variant?: AnimatedTagVariant;
  active?: boolean;
  icon?: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Crisp, low-clutter Post/List Tag Pill.
 * Supports dark (#0E1410), light (#F4F7F2), and active (#B7FF00 with #050706 text) states,
 * with a subtle spring press-in (0.95) and FadeIn/LinearTransition layout.
 * Respects useReducedMotion().
 */
export function AnimatedTag({
  label,
  variant = 'dark',
  active = false,
  icon,
  onPress,
  style,
}: AnimatedTagProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const resolvedVariant: AnimatedTagVariant = active ? 'active' : variant;
  const bg =
    resolvedVariant === 'active'
      ? colors.accent
      : resolvedVariant === 'light'
      ? colors.lightTile
      : colors.surface;
  const fg =
    resolvedVariant === 'active'
      ? colors.onAccent
      : resolvedVariant === 'light'
      ? colors.onLightTile
      : colors.text;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!onPress || reducedMotion) return;
    scale.value = withSpring(0.95, { damping: 18, stiffness: 300 });
  };

  const handlePressOut = () => {
    if (!onPress || reducedMotion) return;
    scale.value = withSpring(1, { damping: 16, stiffness: 260 });
  };

  const handlePress = () => {
    if (!onPress) return;
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    onPress();
  };

  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeIn.duration(180)}
      exiting={reducedMotion ? undefined : FadeOut.duration(140)}
      layout={reducedMotion ? undefined : LinearTransition.duration(180)}
      style={[animStyle, styles.wrap]}
    >
      <Pressable
        onPress={onPress ? handlePress : undefined}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!onPress}
        style={[
          styles.pill,
          {
            backgroundColor: bg,
            borderColor: resolvedVariant === 'dark' ? colors.softEdge : 'transparent',
            borderWidth: resolvedVariant === 'dark' ? 0.5 : 0,
          },
          style,
        ]}
      >
        {icon}
        <Text style={[TYPOGRAPHY.labelSm, { color: fg }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
  },
  pill: {
    minHeight: 34,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
