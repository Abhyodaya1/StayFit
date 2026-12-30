import React, { useEffect, useState } from 'react';
import { StyleProp, TextStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/+';

interface TextDecodeProps {
  text: string;
  style?: StyleProp<TextStyle>;
  color?: string;
  durationMs?: number;
  triggerKey?: string | number;
}

/**
 * Scramble-Fade Text Decode.
 * Briefly scrambles through subtle glyphs and settles left-to-right into target text
 * (~350-500ms, never looping continuously). Respects useReducedMotion().
 */
export function TextDecode({
  text,
  style,
  color,
  durationMs = 400,
  triggerKey,
}: TextDecodeProps) {
  const reducedMotion = useReducedMotion();
  const [rendered, setRendered] = useState(text);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      setRendered(text);
      opacity.value = 1;
      return;
    }

    opacity.value = 0.65;
    opacity.value = withTiming(1, {
      duration: durationMs,
      easing: Easing.out(Easing.cubic),
    });

    const totalSteps = 8;
    const stepMs = Math.max(30, Math.floor(durationMs / totalSteps));
    let step = 0;

    const timer = setInterval(() => {
      step += 1;
      const revealCount = Math.floor((step / totalSteps) * text.length);
      if (step >= totalSteps) {
        setRendered(text);
        clearInterval(timer);
        return;
      }
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < revealCount) return ch;
          return GLYPHS[(idx * 7 + step * 11) % GLYPHS.length];
        })
        .join('');
      setRendered(next);
    }, stepMs);

    return () => clearInterval(timer);
  }, [text, triggerKey, durationMs, reducedMotion, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[style, color ? { color } : undefined, animStyle]}>
      {rendered}
    </Animated.Text>
  );
}
