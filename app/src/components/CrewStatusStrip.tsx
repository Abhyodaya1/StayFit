import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Flame } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../theme';
import { useAppStore } from '../store/useAppStore';

interface CrewStatusStripProps {
  rightLabel?: string;
  onRightPress?: () => void;
  showLeftFlame?: boolean;
  leftPrimaryText?: string;
}

export function CrewStatusStrip({
  rightLabel = 'Alex pushed you',
  onRightPress,
  showLeftFlame = true,
  leftPrimaryText,
}: CrewStatusStripProps) {
  const router = useRouter();
  const colors = useThemeColors();
  const { settings, yokeToast, triggerYoke, clearYokeToast } = useAppStore();

  useEffect(() => {
    if (!yokeToast) return;
    const t = setTimeout(() => clearYokeToast(), 2400);
    return () => clearTimeout(t);
  }, [yokeToast]);

  return (
    <View style={{ gap: 6 }}>
      <View
        style={[
          styles.strip,
          {
            backgroundColor: colors.glassResting,
            borderColor: colors.softEdge,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/awards')}
          style={styles.leftRow}
        >
          {showLeftFlame && <Flame size={14} color={colors.accent} />}
          <Text style={[TYPOGRAPHY.labelMd, TYPOGRAPHY.tabular, { color: colors.text }]}>
            {leftPrimaryText ?? (
              <>
                <Text style={{ color: colors.text }}>{settings.streakDays}d</Text>
                <Text style={{ color: colors.muted }}> · </Text>
                <Text style={{ color: colors.accent }}>#3 Crew</Text>
                <Text style={{ color: colors.muted }}> · {settings.xp.toLocaleString()} XP</Text>
              </>
            )}
          </Text>
        </TouchableOpacity>

        {rightLabel ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (onRightPress) {
                onRightPress();
              } else {
                triggerYoke(`Pushed back · ${rightLabel}`, 15);
              }
            }}
            style={[
              styles.rightPill,
              {
                backgroundColor: colors.glassElevated,
                borderColor: colors.softEdge,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.accent }]} />
            <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>{rightLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {yokeToast && (
        <View
          style={[
            styles.toast,
            {
              backgroundColor: 'rgba(20, 20, 20, 0.96)',
              borderColor: colors.accent,
            },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: colors.accent }]} />
          <Text style={[TYPOGRAPHY.labelMd, { color: colors.text, flex: 1 }]}>
            {yokeToast.message}
          </Text>
          <Text style={[TYPOGRAPHY.monoSm, { color: colors.accent }]}>
            +{yokeToast.xp} XP
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
    gap: 8,
  },
  leftRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  rightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
});
