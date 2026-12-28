import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADII, TYPOGRAPHY } from '../../theme';
import { useThemeColors } from '../../theme/colors';

interface GlassPillProps {
  label?: string;
  children?: React.ReactNode;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
}

export function GlassPill({
  label,
  children,
  active = false,
  onPress,
  style,
  textStyle,
  icon,
}: GlassPillProps) {
  const { accent, onAccent, text } = useThemeColors();

  const content = children ?? (
    <View style={styles.row}>
      {icon}
      {label ? (
        <Text
          style={[
            TYPOGRAPHY.labelSm,
            { color: active ? onAccent : text },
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
      ? { backgroundColor: accent, borderColor: accent }
      : styles.idle,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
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
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idle: {
    backgroundColor: COLORS.glassPill,
    borderColor: COLORS.pillBorder,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
