import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Flame } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useThemeColors } from '../theme';
import { useAppStore } from '../store/useAppStore';
import { GlassSurface } from './glass/GlassSurface';
import { GamificationBurst, StreakFirePulse } from './GamificationEffects';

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
  const { settings, appearance, yokeToast, triggerYoke, clearYokeToast } = useAppStore();

  useEffect(() => {
    if (!yokeToast) return;
    const t = setTimeout(() => clearYokeToast(), 2600);
    return () => clearTimeout(t);
  }, [yokeToast]);

  if (appearance.showXpStrip === false) return null;

  return (
    <View style={{ gap: 8 }}>
      <GlassSurface style={styles.strip}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/awards')}
          style={styles.leftRow}
        >
          {showLeftFlame && (
            <StreakFirePulse>
              <Flame size={15} color={colors.orchid} />
            </StreakFirePulse>
          )}
          <Text style={[TYPOGRAPHY.labelMd, TYPOGRAPHY.tabular, { color: colors.text }]}>
            {leftPrimaryText ?? (
              <>
                <Text style={{ color: colors.orchid }}>{settings.streakDays}d</Text>
                <Text style={{ color: colors.muted }}> · </Text>
                <Text style={{ color: colors.lavender }}>#3 Crew</Text>
                <Text style={{ color: colors.muted }}> · </Text>
                <Text style={{ color: colors.lime }}>{settings.xp.toLocaleString()} XP</Text>
              </>
            )}
          </Text>
        </TouchableOpacity>

        {rightLabel ? (
          <TouchableOpacity
            activeOpacity={0.85}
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
                backgroundColor: colors.orchid,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.deepPurple }]} />
            <Text style={[TYPOGRAPHY.labelSm, { color: colors.deepPurple }]}>
              {rightLabel}
            </Text>
          </TouchableOpacity>
        ) : null}
      </GlassSurface>

      <GamificationBurst
        visible={Boolean(yokeToast)}
        message={yokeToast?.message || ''}
        xp={yokeToast?.xp || 0}
        isLevelUp={(yokeToast?.xp || 0) >= 25}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    gap: 8,
  },
  leftRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  rightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
