import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

interface WipeState {
  active: boolean;
  cx: number;
  cy: number;
  radius: number;
  color: string;
}

interface InkThemeWipeContextValue {
  triggerInkWipe: (
    anchorRef: React.RefObject<View | null>,
    nextColor: string,
    onCommit: () => void
  ) => void;
}

const InkThemeWipeContext = createContext<InkThemeWipeContextValue>({
  triggerInkWipe: (_ref, _color, onCommit) => onCommit(),
});

export function useInkThemeWipe() {
  return useContext(InkThemeWipeContext);
}

/**
 * Dark/Light Ink-Spread Transition.
 * Expands a circular reveal mask from the exact tap coordinates (measureInWindow)
 * across the screen (~460ms, smooth bezier easing) before fading out.
 * Respects useReducedMotion().
 */
export function InkThemeWipeProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [wipe, setWipe] = useState<WipeState>({
    active: false,
    cx: 0,
    cy: 0,
    radius: 600,
    color: '#050706',
  });

  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const commitRef = useRef<(() => void) | null>(null);

  const finishWipe = useCallback(() => {
    setWipe((w) => ({ ...w, active: false }));
  }, []);

  const runCommit = useCallback(() => {
    commitRef.current?.();
    commitRef.current = null;
  }, []);

  const triggerInkWipe = useCallback(
    (
      anchorRef: React.RefObject<View | null>,
      nextColor: string,
      onCommit: () => void
    ) => {
      if (reducedMotion || !anchorRef.current?.measureInWindow) {
        onCommit();
        return;
      }

      anchorRef.current.measureInWindow((x, y, width, height) => {
        const { width: winW, height: winH } = Dimensions.get('window');
        const cx = x + width / 2;
        const cy = y + height / 2;
        const maxDx = Math.max(cx, winW - cx);
        const maxDy = Math.max(cy, winH - cy);
        const radius = Math.ceil(Math.hypot(maxDx, maxDy)) + 24;

        commitRef.current = onCommit;
        setWipe({ active: true, cx, cy, radius, color: nextColor });

        scale.value = 0.02;
        opacity.value = 1;

        scale.value = withTiming(
          1,
          {
            duration: 460,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          },
          (finished) => {
            if (finished) {
              scheduleOnRN(runCommit);
              opacity.value = withTiming(
                0,
                { duration: 180, easing: Easing.out(Easing.quad) },
                (done) => {
                  if (done) scheduleOnRN(finishWipe);
                }
              );
            }
          }
        );
      });
    },
    [reducedMotion, runCommit, finishWipe, scale, opacity]
  );

  const circleStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <InkThemeWipeContext.Provider value={{ triggerInkWipe }}>
      <View style={styles.root}>
        {children}
        {wipe.active && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Animated.View
              style={[
                styles.circle,
                {
                  width: wipe.radius * 2,
                  height: wipe.radius * 2,
                  borderRadius: wipe.radius,
                  left: wipe.cx - wipe.radius,
                  top: wipe.cy - wipe.radius,
                  backgroundColor: wipe.color,
                },
                circleStyle,
              ]}
            />
          </View>
        )}
      </View>
    </InkThemeWipeContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  circle: {
    position: 'absolute',
  },
});
