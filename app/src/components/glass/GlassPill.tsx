import React from 'react';
import { Platform, StyleProp, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RADII, TYPOGRAPHY, useThemeColors } from '../../theme';

interface GlassPillProps {
  label?: string;
  children?: React.ReactNode;
  active?: boolean;
  tone?: 'lime' | 'orchid' | 'lavender';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
}

export function GlassPill({
  label,
  children,
  active = false,
  tone = 'lime',
  onPress,
  style,
  textStyle,
  icon,
}: GlassPillProps) {
  const colors = useThemeColors();
  const activeBg =
    tone === 'orchid'
      ? colors.orchid
      : tone === 'lavender'
      ? colors.lavender
      : colors.lime;
  const activeFg = colors.deepPurple;

  const content = children ?? (
    <View style={styles.row}>
      {icon}
      {label ? (
        <Text
          style={[
            TYPOGRAPHY.labelSm,
            { color: active ? activeFg : colors.text },
            textStyle,
          ]}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );

  const containerStyle = [
    styles.base,
    active
      ? { backgroundColor: activeBg, borderWidth: 0 }
      : { backgroundColor: colors.glassNeutral, borderColor: colors.softEdge, borderWidth: 0.5 },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={() => {
          if (Platform.OS !== 'web') {
            Haptics.selectionAsync().catch(() => {});
          }
          onPress();
        }}
        activeOpacity={0.82}
        style={containerStyle}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={containerStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
