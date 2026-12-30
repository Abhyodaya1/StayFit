import React from 'react';
import { Platform, StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RADII, TYPOGRAPHY, useThemeColors } from '../../theme';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'orchid' | 'lavender';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}

export function GlassButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
  disabled = false,
}: GlassButtonProps) {
  const colors = useThemeColors();
  const isSolid = variant === 'primary' || variant === 'orchid' || variant === 'lavender';
  const bg =
    variant === 'orchid'
      ? colors.orchid
      : variant === 'lavender'
      ? colors.lavender
      : variant === 'primary'
      ? colors.lime
      : colors.glassElevated;
  const fg = isSolid ? colors.deepPurple : colors.text;

  return (
    <TouchableOpacity
      onPress={() => {
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(
            isSolid ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
          ).catch(() => {});
        }
        onPress();
      }}
      disabled={disabled}
      activeOpacity={0.86}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          borderColor: isSolid ? 'transparent' : colors.softEdge,
          borderWidth: isSolid ? 0 : 0.75,
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      <Text style={[TYPOGRAPHY.labelLg, { color: fg }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 46,
    borderRadius: RADII.md,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabled: {
    opacity: 0.45,
  },
});
