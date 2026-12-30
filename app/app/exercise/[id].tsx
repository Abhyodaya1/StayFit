import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Star } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { ExerciseArt } from '../../src/components/ExerciseArt';
import { AnimatedTag, CheckmarkDraw } from '../../src/components/motion';
import { exerciseRepo, workoutRepo } from '../../src/db/repos';
import { useAppStore } from '../../src/store/useAppStore';
import { Exercise } from '../../src/types/models';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { settings, startLiveSession } = useAppStore();

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [history, setHistory] = useState<{ dateIso: string; bestKg: number; bestReps: number; oneRm: number; setsCount: number }[]>([]);

  useEffect(() => {
    if (!id) return;
    exerciseRepo.getById(id).then(setExercise);
    workoutRepo.getExerciseHistory(id).then(setHistory);
  }, [id]);

  if (!exercise) {
    return (
      <GlassCanvas>
        <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[TYPOGRAPHY.bodyMd, { color: colors.muted }]}>Loading exercise...</Text>
        </SafeAreaView>
      </GlassCanvas>
    );
  }

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 40,
            gap: cardGap,
          }}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <ArrowLeft size={18} color={COLORS.softWhite} />
            </TouchableOpacity>
            <View style={{ flex: 1, gap: 4 }}>
              <AnimatedTag
                label={`${exercise.primary.toUpperCase()} · ${exercise.equipment.toUpperCase()}`}
                variant="dark"
              />
              <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]} numberOfLines={1}>
                {exercise.name}
              </Text>
            </View>
            <GlassPill
              label="Start"
              active
              onPress={() => {
                startLiveSession(exercise.name, [exercise]);
                router.push('/session');
              }}
            />
          </View>

          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <ExerciseArt slug={exercise.art} height={230} live />
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Difficulty: {exercise.difficulty}
              </Text>
              <TouchableOpacity
                onPress={async () => {
                  const next = await exerciseRepo.toggleFavorite(exercise.id);
                  setExercise({ ...exercise, isFavorite: next });
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                {exercise.isFavorite ? (
                  <>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>Saved</Text>
                    <CheckmarkDraw checked={exercise.isFavorite} size={16} color={colors.accent} />
                  </>
                ) : (
                  <Star size={18} color={colors.muted} fill="none" />
                )}
              </TouchableOpacity>
            </View>
          </GlassCard>

          <GlassCard style={{ padding: cardPadding, gap: 8 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>How to</Text>
            {exercise.steps.map((step, i) => (
              <Text key={i} style={[TYPOGRAPHY.bodyMd, { color: COLORS.mutedText }]}>
                {i + 1}. {step}
              </Text>
            ))}
          </GlassCard>

          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>History</Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                {history.length} sessions
              </Text>
            </View>
            {history.length === 0 ? (
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                No logged sets yet. Tap Start to log your first session.
              </Text>
            ) : (
              history.map((h, i) => (
                <View key={i} style={styles.histRow}>
                  <View>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite }]}>
                      {new Date(h.dateIso).toLocaleDateString()}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                      {h.setsCount} sets · Est. 1RM {h.oneRm} {settings.unit}
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>
                    {h.bestKg} {settings.unit} × {h.bestReps}
                  </Text>
                </View>
              ))
            )}
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutralBorder,
  },
});
