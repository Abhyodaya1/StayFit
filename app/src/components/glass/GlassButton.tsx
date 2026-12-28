import React from 'react';
import { StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADII, TYPOGRAPHY } from '../../theme';
import { useThemeColors } from '../../theme/colors';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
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
  const { accent, onAccent, text } = useThemeColors();
  const isPrimary = variant === 'primary';

  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(
          isPrimary ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
        ).catch(() => {});
        onPress();
      }}
      disabled={disabled}
      activeOpacity={0.86}
      style={[
        styles.base,
        isPrimary
          ? { backgroundColor: accent }
          : styles.secondary,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          TYPOGRAPHY.labelLg,
          { color: isPrimary ? onAccent : text },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.pill,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondary: {
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
  },
  disabled: {
    opacity: 0.45,
  },
});
