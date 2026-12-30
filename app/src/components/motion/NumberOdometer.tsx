import React, { useEffect, useRef } from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

interface DigitDrumProps {
  digit: number;
  index: number;
  lineHeight: number;
  textStyle: StyleProp<TextStyle>;
}

function DigitDrum({ digit, index, lineHeight, textStyle }: DigitDrumProps) {
  const reducedMotion = useReducedMotion();
  const prevDigit = useRef(digit);
  const translateY = useSharedValue(-digit * lineHeight);
  const tilt = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      translateY.value = -digit * lineHeight;
      tilt.value = 0;
      prevDigit.current = digit;
      return;
    }
    const stagger = Math.min(index * 24, 120);
    if (prevDigit.current !== digit) {
      tilt.value = 14;
      tilt.value = withDelay(
        stagger,
        withTiming(0, { duration: 340, easing: Easing.out(Easing.cubic) })
      );
    }
    translateY.value = withDelay(
      stagger,
      withTiming(-digit * lineHeight, {
        duration: 360,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      })
    );
    prevDigit.current = digit;
  }, [digit, index, lineHeight, reducedMotion, translateY, tilt]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 300 },
      { translateY: translateY.value },
      { rotateX: `${tilt.value}deg` },
    ],
  }));

  return (
    <View style={{ height: lineHeight, overflow: 'hidden', paddingHorizontal: 0.5 }}>
      <Animated.View style={animStyle}>
        {DIGITS.map((d) => (
          <Text
            key={d}
            style={[
              textStyle,
              styles.tabular,
              { height: lineHeight, lineHeight },
            ]}
          >
            {d}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

interface NumberOdometerProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  style?: StyleProp<TextStyle>;
  color?: string;
}

/**
 * Mechanical Odometer / Speedometer Digits.
 * Splits numeric string digit-by-digit and animates each digit in a tabular
 * vertical rolling drum with slight left-to-right stagger.
 * Respects useReducedMotion().
 */
export function NumberOdometer({
  value,
  prefix = '',
  suffix = '',
  style,
  color,
}: NumberOdometerProps) {
  const flat = StyleSheet.flatten(style) || {};
  const fontSize = typeof flat.fontSize === 'number' ? flat.fontSize : 28;
  const lineHeight =
    typeof flat.lineHeight === 'number' ? flat.lineHeight : Math.round(fontSize * 1.15);

  const textStyle: StyleProp<TextStyle> = [
    style,
    color ? { color } : undefined,
    styles.tabular,
  ];

  const formatted =
    typeof value === 'number' ? value.toLocaleString() : String(value);
  const full = `${prefix}${formatted}${suffix}`;
  const chars = full.split('');

  return (
    <View style={styles.row} accessibilityLabel={full}>
      {chars.map((ch, idx) => {
        const num = Number(ch);
        if (ch >= '0' && ch <= '9' && !Number.isNaN(num)) {
          return (
            <DigitDrum
              key={`d-${idx}`}
              digit={num}
              index={idx}
              lineHeight={lineHeight}
              textStyle={textStyle}
            />
          );
        }
        return (
          <Text
            key={`c-${idx}`}
            style={[textStyle, { height: lineHeight, lineHeight }]}
          >
            {ch}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
