import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Play,
  Pause,
  SkipForward,
  Palette,
  SlidersHorizontal,
  User,
  Flame,
  Check,
  MapPin,
  Dumbbell,
  Zap,
  Sparkles,
  Share2,
} from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { Rise } from '../../src/components/Rise';
import { useAppStore } from '../../src/store/useAppStore';
import { exerciseRepo } from '../../src/db/repos';
import { Exercise, ReadinessMode, TodayBlockId } from '../../src/types/models';
import { getEloSubdivision, getEloTier } from '../../src/utils/elo';
import { CREW_JAMS_PLAYLIST } from '../../src/services/music';
import { CREW_IMAGES } from '../../src/utils/media';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const READINESS_OPTIONS: { id: ReadinessMode; label: string; hint: string }[] = [
  { id: 'protect', label: 'Protect', hint: 'Light load · 0 ELO loss on planned recovery' },
  { id: 'maintain', label: 'Maintain', hint: 'Steady volume · keep weekly consistency' },
  { id: 'progress', label: 'Progress', hint: 'Push top sets · chase +25 ELO bonus' },
];

export default function TodayScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap, isCompact } = useResponsive();
  const {
    settings,
    appearance,
    activePlace,
    routines,
    recentSessions,
    weeklyDoneCount,
    crew,
    jamIdx,
    jamPlaying,
    setReadiness,
    cheerMember,
    cheerAllCrew,
    toggleJamPlay,
    nextJam,
    startLiveSession,
  } = useAppStore();

  const [todayExercises, setTodayExercises] = useState<Exercise[]>([]);
  const [shareJam, setShareJam] = useState(true);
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
  const tier = getEloTier(settings.elo);
  const subdiv = getEloSubdivision(settings.elo);
  const currentJam = CREW_JAMS_PLAYLIST[jamIdx % CREW_JAMS_PLAYLIST.length];
  const visibleBlocks = appearance.todayBlocks.filter(
    (b) => !appearance.hiddenTodayBlocks.includes(b)
  );

  const renderBlock = (blockId: TodayBlockId, idx: number) => {
    switch (blockId) {
      case 'elo_pill':
        return (
          <Rise key={blockId} index={idx + 1}>
            <TouchableOpacity activeOpacity={0.85} onPress={() => router.push('/profile')}>
              <GlassCard variant="elevated" style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowGap10}>
                    <View
                      style={[
                        styles.eloBadge,
                        { backgroundColor: colors.accent },
                      ]}
                    >
                      <Zap size={14} color={colors.onAccent} />
                    </View>
                    <View>
                      <Text
                        style={[
                          TYPOGRAPHY.titleMd,
                          TYPOGRAPHY.tabular,
                          { color: colors.text },
                        ]}
                      >
                        {settings.elo.toLocaleString()} ELO{' '}
                        <Text style={{ color: colors.muted, fontWeight: '400' }}>
                          · {tier.name} {subdiv}
                        </Text>
                      </Text>
                      <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                        +{settings.eloWeeklyDelta} this week · {settings.streakDays}d streak
                      </Text>
                    </View>
                  </View>
                  <GlassPill label={settings.goalMode.toUpperCase()} active />
                </View>
              </GlassCard>
            </TouchableOpacity>
          </Rise>
        );

      case 'readiness_pill': {
        const activeOpt =
          READINESS_OPTIONS.find((o) => o.id === settings.readiness) || READINESS_OPTIONS[1];
        return (
          <Rise key={blockId} index={idx + 1}>
            <GlassCard style={{ padding: 12, gap: 8 }}>
              <View style={styles.segmentRow}>
                {READINESS_OPTIONS.map((opt) => {
                  const active = settings.readiness === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      activeOpacity={0.85}
                      onPress={() => setReadiness(opt.id)}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: active ? colors.accent : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.labelMd,
                          { color: active ? colors.onAccent : colors.muted },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, paddingHorizontal: 4 }]}>
                {activeOpt.hint}
              </Text>
            </GlassCard>
          </Rise>
        );
      }

      case 'session_hero':
        return (
          <Rise key={blockId} index={idx + 1}>
            <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 14 }}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                  NEXT SESSION · {settings.readiness.toUpperCase()}
                </Text>
                <GlassPill
                  label={activePlace?.name || 'Local Gym'}
                  icon={<MapPin size={12} color={colors.accent} />}
                  onPress={() => router.push('/places')}
                />
              </View>

              <View style={{ gap: 4 }}>
                <Text style={[TYPOGRAPHY.headlineLg, { color: colors.text }]}>
                  {nextRoutine?.name || 'Upper Body Focus'}
                </Text>
                <Text style={[TYPOGRAPHY.bodyMd, { color: colors.muted }]}>
                  {todayExercises.length} exercises · ~45 min
                  {settings.lightSession ? ' · Light intensity' : ''}
                </Text>
              </View>

              <View style={styles.chipWrap}>
                {todayExercises.slice(0, 4).map((ex) => (
                  <View
                    key={ex.id}
                    style={[
                      styles.moveChip,
                      { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
                    ]}
                  >
                    <Text style={[TYPOGRAPHY.bodySm, { color: colors.text }]}>{ex.name}</Text>
                  </View>
                ))}
              </View>

              <GlassButton
                label="Start Workout"
                icon={<Play size={16} color={colors.onAccent} fill={colors.onAccent} />}
                onPress={handleStartToday}
              />
            </GlassCard>
          </Rise>
        );

      case 'crew_strip':
        return (
          <Rise key={blockId} index={idx + 1}>
            <GlassCard style={{ padding: cardPadding, gap: 12 }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Your Crew</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    {crew.filter((m) => m.weeklyDone >= m.weeklyGoal).length} of {crew.length} hit weekly goal
                  </Text>
                </View>
                <GlassPill
                  label="Cheer All"
                  icon={<Sparkles size={12} color={colors.accent} />}
                  onPress={() => cheerAllCrew()}
                />
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 14, paddingVertical: 2 }}
              >
                {crew.map((member) => {
                  const avatarSrc =
                    CREW_IMAGES[member.avatarKey as keyof typeof CREW_IMAGES] || CREW_IMAGES.alex;
                  const onTrack = member.weeklyDone >= member.weeklyGoal;
                  return (
                    <View key={member.id} style={styles.crewMember}>
                      <View
                        style={[
                          styles.avatarRing,
                          {
                            borderColor: onTrack ? colors.accent : colors.softEdge,
                          },
                        ]}
                      >
                        <Image source={avatarSrc} style={styles.crewAvatar} />
                      </View>
                      <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                        {member.name}
                      </Text>
                      <Text
                        style={[
                          TYPOGRAPHY.labelSm,
                          TYPOGRAPHY.tabular,
                          { color: colors.muted },
                        ]}
                      >
                        {member.weeklyDone}/{member.weeklyGoal} days
                      </Text>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => cheerMember(member.id)}
                        style={[
                          styles.cheerBtn,
                          {
                            backgroundColor: member.cheeredToday
                              ? colors.accent
                              : colors.glassElevated,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            TYPOGRAPHY.labelSm,
                            {
                              color: member.cheeredToday ? colors.onAccent : colors.text,
                            },
                          ]}
                        >
                          {member.cheeredToday ? 'Cheered' : 'Cheer'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </ScrollView>
            </GlassCard>
          </Rise>
        );

      case 'music_strip':
        return (
          <Rise key={blockId} index={idx + 1}>
            <GlassCard
              style={{
                minHeight: 56,
                paddingHorizontal: 14,
                paddingVertical: 10,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]} numberOfLines={1}>
                  {currentJam.title}
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]} numberOfLines={1}>
                  {currentJam.artist} · {currentJam.bpm} BPM
                </Text>
              </View>

              <View style={styles.rowGap8}>
                <TouchableOpacity
                  onPress={() => setShareJam((v) => !v)}
                  style={[
                    styles.miniIconBtn,
                    {
                      backgroundColor: shareJam ? colors.accent : colors.glassElevated,
                    },
                  ]}
                >
                  <Share2 size={14} color={shareJam ? colors.onAccent : colors.muted} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={toggleJamPlay}
                  style={[styles.miniIconBtn, { backgroundColor: colors.glassElevated }]}
                >
                  {jamPlaying ? (
                    <Pause size={15} color={colors.text} />
                  ) : (
                    <Play size={15} color={colors.text} />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={nextJam}
                  style={[styles.miniIconBtn, { backgroundColor: colors.glassElevated }]}
                >
                  <SkipForward size={15} color={colors.text} />
                </TouchableOpacity>
              </View>
            </GlassCard>
          </Rise>
        );
    }
  };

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
              <View>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                  CREW · {settings.alias.toUpperCase()}
                </Text>
                <Text
                  style={[
                    isCompact ? TYPOGRAPHY.displayLgMobile : TYPOGRAPHY.headlineLg,
                    { color: colors.text },
                  ]}
                >
                  Today
                </Text>
              </View>

              <View style={styles.rowGap8}>
                <TouchableOpacity
                  onPress={() => router.push('/personalize')}
                  style={[styles.iconCircle, { backgroundColor: colors.glassElevated, borderColor: colors.softEdge }]}
                >
                  <Palette size={17} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/settings')}
                  style={[styles.iconCircle, { backgroundColor: colors.glassElevated, borderColor: colors.softEdge }]}
                >
                  <SlidersHorizontal size={17} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/profile')}
                  style={[styles.iconCircle, { backgroundColor: colors.accent, borderColor: colors.accent }]}
                >
                  <User size={17} color={colors.onAccent} />
                </TouchableOpacity>
              </View>
            </View>
          </Rise>

          {/* Modular Today Blocks */}
          {visibleBlocks.map((blockId, idx) => renderBlock(blockId, idx))}

          {/* This week consistency (Zero-Red Rule) */}
          <Rise index={visibleBlocks.length + 1}>
            <GlassCard style={{ padding: cardPadding, gap: 12 }}>
              <View style={styles.rowBetween}>
                <View style={styles.rowGap8}>
                  <Flame size={16} color={colors.accent} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>This week</Text>
                </View>
                <Text style={[TYPOGRAPHY.labelMd, TYPOGRAPHY.tabular, { color: colors.accent }]}>
                  {doneDays} / {settings.weeklyGoal} days
                </Text>
              </View>

              <View style={styles.weekRow}>
                {WEEK_DAYS.map((day, idx) => {
                  const done = idx < weeklyDoneCount;
                  return (
                    <View key={idx} style={styles.dayCol}>
                      <View
                        style={[
                          styles.dayDot,
                          {
                            backgroundColor: done ? colors.accent : colors.glassNeutral,
                            borderColor: done ? colors.accent : colors.softEdge,
                          },
                        ]}
                      >
                        {done && <Check size={14} color={colors.onAccent} strokeWidth={3} />}
                      </View>
                      <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>{day}</Text>
                    </View>
                  );
                })}
              </View>
            </GlassCard>
          </Rise>

          {/* Recent Sessions */}
          <Rise index={visibleBlocks.length + 2}>
            <View style={{ gap: 10 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Recent sessions</Text>
              {recentSessions.slice(0, 3).map((sess) => (
                <GlassCard key={sess.id} style={{ padding: 14 }}>
                  <View style={styles.rowBetween}>
                    <View style={styles.rowGap10}>
                      <View style={[styles.sessionIcon, { backgroundColor: colors.glassElevated }]}>
                        <Dumbbell size={16} color={colors.accent} />
                      </View>
                      <View>
                        <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>{sess.title}</Text>
                        <Text style={[TYPOGRAPHY.bodySm, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                          {new Date(sess.dateIso).toLocaleDateString()} · {Math.round(sess.durationSec / 60)} min
                        </Text>
                      </View>
                    </View>
                    <Text style={[TYPOGRAPHY.labelMd, TYPOGRAPHY.tabular, { color: colors.accent }]}>
                      {Math.round(sess.totalVolumeKg).toLocaleString()} {settings.unit}
                    </Text>
                  </View>
                </GlassCard>
              ))}
            </View>
          </Rise>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowGap10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eloBadge: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentBtn: {
    flex: 1,
    height: 38,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moveChip: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  crewMember: { alignItems: 'center', gap: 6, width: 78 },
  avatarRing: {
    width: 56,
    height: 56,
    borderRadius: RADII.pill,
    borderWidth: 2,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crewAvatar: { width: 48, height: 48, borderRadius: RADII.pill },
  cheerBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  miniIconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 6 },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
