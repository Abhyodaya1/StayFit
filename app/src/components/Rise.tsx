import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

export function Rise({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const delay = 35 + Math.min(index, 7) * 60;
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380).springify().damping(18)} style={style}>
      {children}
    </Animated.View>
  );
}
