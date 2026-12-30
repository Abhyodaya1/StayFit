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
  const isPrimary = variant === 'primary' || variant === 'orchid';

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(
        isPrimary ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
      ).catch(() => {});
    }
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.86}
      style={[
        styles.base,
        {
          backgroundColor: isPrimary ? colors.accent : colors.raisedSurface,
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          TYPOGRAPHY.labelLg,
          { color: isPrimary ? colors.onAccent : colors.text },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    borderRadius: RADII.pill,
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
