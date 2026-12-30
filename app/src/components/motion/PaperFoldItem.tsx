import React, { useEffect, useState } from 'react';
import { Platform, StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Star, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { RADII, SPACING, TYPOGRAPHY, useThemeColors } from '../../theme';
import { CheckmarkDraw } from './CheckmarkDraw';

interface PaperFoldItemProps {
  children: React.ReactNode;
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
  favoriteLabel?: string;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * PaperFoldItem:
 * - Favorite / Add feedback: triggers CheckmarkDraw + smoothly reveals a subtle
 *   status text label ("Saved" / "Added to Favorites") without layout jump.
 * - Cross-off (×) Paper-Fold Collapse: hinges along horizontal axis
 *   (rotateX 0deg -> -88deg with perspective 800, opacity 1 -> 0.2), then collapses
 *   scaleY/height to 0 (~360ms total on UI thread) and calls onDismiss via scheduleOnRN.
 * - Wrapped in React.memo for cached/memoized lists.
 * - Respects useReducedMotion().
 */
export const PaperFoldItem = React.memo(function PaperFoldItem({
  children,
  isFavorited = false,
  onToggleFavorite,
  favoriteLabel = 'Added to Favorites',
  onDismiss,
  style,
}: PaperFoldItemProps) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const [collapsing, setCollapsing] = useState(false);

  const rotateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const maxHeight = useSharedValue(420);

  useEffect(() => {
    rotateX.value = 0;
    opacity.value = 1;
    scaleY.value = 1;
    maxHeight.value = 420;
  }, [rotateX, opacity, scaleY, maxHeight]);

  const handleDismiss = () => {
    if (!onDismiss || collapsing) return;
    setCollapsing(true);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    if (reducedMotion) {
      opacity.value = withTiming(0, { duration: 120 }, (done) => {
        if (done) scheduleOnRN(onDismiss);
      });
      return;
    }

    // 1. Hinge/fold along horizontal axis (0deg -> -88deg)
    rotateX.value = withTiming(-88, {
      duration: 180,
      easing: Easing.in(Easing.cubic),
    });
    opacity.value = withTiming(0.2, { duration: 180 });

    // 2. Collapse height/scaleY cleanly so items below slide up
    scaleY.value = withDelay(
      150,
      withTiming(0, { duration: 190, easing: Easing.inOut(Easing.cubic) })
    );
    maxHeight.value = withDelay(
      150,
      withTiming(
        0,
        { duration: 200, easing: Easing.inOut(Easing.cubic) },
        (finished) => {
          if (finished) {
            scheduleOnRN(onDismiss);
          }
        }
      )
    );
  };

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    maxHeight: maxHeight.value,
    overflow: 'hidden' as const,
    transform: [
      { perspective: 800 },
      { rotateX: `${rotateX.value}deg` },
      { scaleY: scaleY.value },
    ],
  }));

  return (
    <Animated.View style={[animStyle, style]}>
      <View style={styles.container}>
        <View style={styles.contentWrap}>{children}</View>

        {(onToggleFavorite || onDismiss) && (
          <View style={styles.actionsCol}>
            {onToggleFavorite && (
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.selectionAsync().catch(() => {});
                  }
                  onToggleFavorite();
                }}
                accessibilityLabel={isFavorited ? 'Remove favorite' : 'Add to favorites'}
                style={[
                  styles.iconAction,
                  {
                    backgroundColor: isFavorited ? colors.accent : colors.glassNeutral,
                  },
                ]}
              >
                {isFavorited ? (
                  <CheckmarkDraw
                    checked={isFavorited}
                    size={15}
                    color={colors.onAccent}
                    strokeWidth={2.8}
                  />
                ) : (
                  <Star size={15} color={colors.muted} />
                )}
              </TouchableOpacity>
            )}

            {onDismiss && (
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={handleDismiss}
                accessibilityLabel="Dismiss item"
                style={[styles.iconAction, { backgroundColor: colors.glassNeutral }]}
              >
                <X size={15} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {isFavorited && (
        <Animated.View
          entering={reducedMotion ? undefined : FadeIn.duration(180)}
          exiting={reducedMotion ? undefined : FadeOut.duration(120)}
          style={styles.savedRow}
        >
          <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
            {favoriteLabel}
          </Text>
        </Animated.View>
      )}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  contentWrap: {
    flex: 1,
  },
  actionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  iconAction: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedRow: {
    marginTop: 4,
  },
});
