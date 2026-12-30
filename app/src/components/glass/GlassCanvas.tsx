import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SharedValue } from 'react-native-reanimated';
import { useThemeColors } from '../../theme/colors';
import { AmbientLinesBackground } from '../AmbientLinesBackground';

/**
 * #050706 background with #101A10 top glow and scroll-reactive minimalist scaling lines.
 */
export function GlassCanvas({
  children,
  pureBlack = false,
  showHeaderGlow = true,
  scrollY,
}: {
  children: React.ReactNode;
  pureBlack?: boolean;
  showHeaderGlow?: boolean;
  scrollY?: SharedValue<number>;
}) {
  const colors = useThemeColors();
  return (
    <View style={[styles.root, { backgroundColor: pureBlack ? '#000000' : colors.bg }]}>
      {!pureBlack && showHeaderGlow && <AmbientLinesBackground scrollY={scrollY} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
