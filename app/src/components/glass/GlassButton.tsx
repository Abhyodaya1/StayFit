import React from 'react';
import { Platform, StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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

  if (isPrimary) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.86}
        style={[styles.touchWrap, disabled && styles.disabled, style]}
      >
        <LinearGradient
          colors={[colors.accentStart, colors.accentEnd]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.base}
        >
          {icon}
          <Text style={[TYPOGRAPHY.labelLg, { color: colors.onGradient }]}>{label}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.86}
      style={[
        styles.base,
        { backgroundColor: colors.raisedSurface },
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon}
      <Text style={[TYPOGRAPHY.labelLg, { color: colors.text }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchWrap: {
    borderRadius: RADII.md,
    overflow: 'hidden',
  },
  base: {
    height: 46,
    borderRadius: RADII.md,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabled: {
    opacity: 0.45,
  },
});
