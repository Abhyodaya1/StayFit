import React from 'react';
import { Platform, StyleProp, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
  onPress,
  style,
  textStyle,
  icon,
}: GlassPillProps) {
  const colors = useThemeColors();

  const content = children ?? (
    <View style={styles.row}>
      {icon}
      {label ? (
        <Text
          style={[
            TYPOGRAPHY.labelSm,
            { color: active ? colors.onGradient : colors.text },
            textStyle,
          ]}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );

  const pillNode = active ? (
    <LinearGradient
      colors={[colors.accentStart, colors.accentEnd]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={[styles.base, style]}
    >
      {content}
    </LinearGradient>
  ) : (
    <View style={[styles.base, { backgroundColor: colors.raisedSurface }, style]}>
      {content}
    </View>
  );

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
        style={styles.selfStart}
      >
        {pillNode}
      </TouchableOpacity>
    );
  }

  return <View style={styles.selfStart}>{pillNode}</View>;
}

const styles = StyleSheet.create({
  selfStart: {
    alignSelf: 'flex-start',
  },
  base: {
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
