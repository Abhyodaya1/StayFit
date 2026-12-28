import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useThemeColors } from '../../theme/colors';

/**
 * 60% Pure OLED Black Canvas (or custom bg from Personalizer).
 */
export function GlassCanvas({
  children,
  pureBlack = false,
}: {
  children: React.ReactNode;
  pureBlack?: boolean;
}) {
  const { bg } = useThemeColors();
  return (
    <View style={[styles.root, { backgroundColor: pureBlack ? '#000000' : bg }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
