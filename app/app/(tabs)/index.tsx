import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Play,
  MapPin,
  SlidersHorizontal,
  Dumbbell,
  Flame,
  Check,
  Calculator,
  BookOpen,
  Feather,
  Calendar,
  Ruler,
} from 'lucide-react-native';
import { COLORS, RADII, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { Rise } from '../../src/components/Rise';
import { useAppStore } from '../../src/store/useAppStore';
import { exerciseRepo } from '../../src/db/repos';
import { Exercise } from '../../src/types/models';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function TodayScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap, isCompact } = useResponsive();
  const {
    settings,
    activePlace,
    routines,
    recentSessions,
    weeklyDoneCount,
    updateSetting,
    startLiveSession,
  } = useAppStore();

  const [todayExercises, setTodayExercises] = useState<Exercise[]>([]);
  const nextRoutine = routines[0];

  useEffect(() => {
    if (!nextRoutine) return;
    exerciseRepo.getByIds(nextRoutine.exerciseIds).then(setTodayExercises);
  }, [nextRoutine?.id]);

  const handleStartToday = () => {
    if (!nextRoutine || todayExercises.length === 0) return;
    startLiveSession(nextRoutine.name, todayExercises, nextRoutine.id);
    router.push('/session');
  };

  const doneDays = Math.min(settings.weeklyGoal, weeklyDoneCount);

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 110,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Rise index={0}>
            <View style={styles.header}>
              <View style={styles.rowGap10}>
                <Text
                  style={[
                    isCompact ? TYPOGRAPHY.displayLgMobile : TYPOGRAPHY.headlineLg,
                    { color: COLORS.softWhite },
                  ]}
                >
                  Today
                </Text>
                <GlassPill
                  label={settings.lightSession ? 'Light Mode' : 'Standard'}
                  active={settings.lightSession}
                  icon={
                    <Feather
                      size={13}
                      color={settings.lightSession ? COLORS.abyssalTeal : COLORS.champagneGold}
                    />
                  }
                  onPress={() => updateSetting('lightSession', !settings.lightSession)}
                />
              </View>

              <View style={styles.rowGap8}>
                <TouchableOpacity onPress={() => router.push('/places')} style={styles.iconCircle}>
                  <MapPin size={18} color={COLORS.softWhite} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/settings')} style={styles.iconCircle}>
                  <SlidersHorizontal size={18} color={COLORS.softWhite} />
                </TouchableOpacity>
              </View>
            </View>
          </Rise>

          {/* Next Workout Card */}
          <Rise index={1}>
            <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 16 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>
                    {settings.lightSession ? 'LIGHT SESSION · 2 SETS' : 'NEXT UP · ROTATION A'}
                  </Text>
                  <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>
                    {nextRoutine?.name || 'Push · Chest & Triceps'}
                  </Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                    {todayExercises.length} moves · {activePlace?.name || 'Local Gym'}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/train')}
                  style={styles.bodyMapBtn}
                >
                  <Dumbbell size={22} color={COLORS.champagneGold} />
                </TouchableOpacity>
              </View>

              <View style={{ gap: 10 }}>
                <GlassButton
                  label="Start Today's Session"
                  icon={<Play size={16} color={COLORS.abyssalTeal} fill={COLORS.abyssalTeal} />}
                  onPress={handleStartToday}
                />
                <GlassButton
                  label="Pick Muscles on Body Map"
                  variant="secondary"
                  onPress={() => router.push('/(tabs)/train')}
                />
              </View>
            </GlassCard>
          </Rise>

          {/* Weekly Consistency (Zero-Red Rule) */}
          <Rise index={2}>
            <GlassCard style={{ padding: cardPadding, gap: 12 }}>
              <View style={styles.rowBetween}>
                <View style={styles.rowGap6}>
                  <Flame size={16} color={COLORS.champagneGold} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>This week</Text>
                </View>
                <Text style={[TYPOGRAPHY.monoSm, { color: COLORS.champagneGold }]}>
                  {doneDays} / {settings.weeklyGoal} days
                </Text>
              </View>

              <View style={styles.weekRow}>
                {WEEK_DAYS.map((label, idx) => {
                  const isDone = idx < doneDays;
                  const isToday = idx === doneDays;
                  return (
                    <View key={idx} style={styles.dayCol}>
                      <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>{label}</Text>
                      <View
                        style={[
                          styles.dayCircle,
                          isDone && styles.dayDone,
                          isToday && !isDone && styles.dayToday,
                        ]}
                      >
                        {isDone ? (
                          <Check size={14} color={COLORS.abyssalTeal} strokeWidth={3} />
                        ) : isToday ? (
                          <Text style={[TYPOGRAPHY.monoSm, { color: COLORS.champagneGold }]}>
                            {idx + 1}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            </GlassCard>
          </Rise>

          {/* Quick Shortcuts Grid */}
          <Rise index={3}>
            <View style={styles.grid2}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/routines')}>
                <GlassCard style={{ padding: cardPadding, gap: 6 }}>
                  <Calendar size={18} color={COLORS.champagneGold} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Routines</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                    {routines.length} plans
                  </Text>
                </GlassCard>
              </TouchableOpacity>

              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/tools')}>
                <GlassCard style={{ padding: cardPadding, gap: 6 }}>
                  <Calculator size={18} color={COLORS.champagneGold} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Calculators</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>12 tools</Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          </Rise>

          <Rise index={4}>
            <View style={styles.grid2}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/journal')}>
                <GlassCard style={{ padding: cardPadding, gap: 6 }}>
                  <BookOpen size={18} color={COLORS.champagneGold} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Journal</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>Form &amp; cues</Text>
                </GlassCard>
              </TouchableOpacity>

              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/measures')}>
                <GlassCard style={{ padding: cardPadding, gap: 6 }}>
                  <Ruler size={18} color={COLORS.champagneGold} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Measures</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>Body &amp; weight</Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          </Rise>

          {/* Recent Sessions */}
          <Rise index={5}>
            <GlassCard style={{ padding: cardPadding, gap: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                  Recent Sessions
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                  {recentSessions.length} logged
                </Text>
              </View>

              {recentSessions.slice(0, 3).map((sess) => (
                <View key={sess.id} style={styles.sessRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite, fontWeight: '600' }]}>
                      {sess.title}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                      {new Date(sess.dateIso).toLocaleDateString()} · {sess.setsCompleted} sets
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>
                    {sess.totalVolumeKg.toLocaleString()} {settings.unit}
                  </Text>
                </View>
              ))}
            </GlassCard>
          </Rise>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowGap6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyMapBtn: {
    width: 50,
    height: 50,
    borderRadius: RADII.md,
    backgroundColor: COLORS.glassBlankNeutral,
    borderWidth: 1,
    borderColor: COLORS.neutralBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 6 },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.glassBlankNeutral,
    borderWidth: 1,
    borderColor: COLORS.neutralBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDone: { backgroundColor: COLORS.champagneGold, borderColor: COLORS.champagneGold },
  dayToday: {
    borderColor: COLORS.champagneGold,
    borderWidth: 2,
    backgroundColor: 'rgba(11, 59, 59, 0.5)',
  },
  grid2: { flexDirection: 'row', gap: 12 },
  sessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutralBorder,
  },
});
