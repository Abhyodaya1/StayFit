import React from 'react';
import { Platform, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';

interface DragLiftCardProps {
  children: React.ReactNode;
  index: number;
  itemCount: number;
  rowHeight?: number;
  onReorder: (fromIndex: number, toIndex: number) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tactile Drag-Lift & Reorder.
 * Long-press + pan lifts the row (scale 1.03, deeper shadow, light haptic),
 * tracks vertical drag, and commits the reordered index on release.
 * Respects useReducedMotion().
 */
export function DragLiftCard({
  children,
  index,
  itemCount,
  rowHeight = 58,
  onReorder,
  style,
}: DragLiftCardProps) {
  const reducedMotion = useReducedMotion();
  const isLifted = useSharedValue(0);
  const translateY = useSharedValue(0);

  const triggerLiftHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const commitDrop = (deltaRows: number) => {
    if (deltaRows === 0) return;
    const nextIdx = Math.max(0, Math.min(itemCount - 1, index + deltaRows));
    if (nextIdx !== index) {
      onReorder(index, nextIdx);
    }
  };

  const panGesture = Gesture.Pan()
    .activateAfterLongPress(180)
    .onStart(() => {
      isLifted.value = 1;
      scheduleOnRN(triggerLiftHaptic);
    })
    .onUpdate((e) => {
      translateY.value = e.translationY;
    })
    .onEnd((e) => {
      const deltaRows = Math.round(e.translationY / rowHeight);
      isLifted.value = 0;
      translateY.value = reducedMotion
        ? 0
        : withSpring(0, { damping: 20, stiffness: 260 });
      scheduleOnRN(commitDrop, deltaRows);
    })
    .onFinalize(() => {
      isLifted.value = 0;
      translateY.value = reducedMotion
        ? 0
        : withSpring(0, { damping: 20, stiffness: 260 });
    });

  const animStyle = useAnimatedStyle(() => {
    const lifted = isLifted.value > 0.5;
    const targetScale = reducedMotion ? 1 : lifted ? 1.03 : 1;
    return {
      zIndex: lifted ? 20 : 1,
      elevation: lifted ? 10 : 0,
      shadowOpacity: lifted ? 0.35 : 0,
      transform: [
        { translateY: translateY.value },
        {
          scale: reducedMotion
            ? 1
            : withSpring(targetScale, { damping: 18, stiffness: 240 }),
        },
      ],
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        layout={reducedMotion ? undefined : LinearTransition.springify().damping(20)}
        style={[styles.card, animStyle, style]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 16,
  },
});
