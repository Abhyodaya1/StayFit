import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Play,
  Pause,
  SkipForward,
  SlidersHorizontal,
  Flame,
  Check,
  MapPin,
  Dumbbell,
  Accessibility,
  MessageSquare,
  X,
  Zap,
} from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import {
  GlassButton,
  GlassCanvas,
  GlassCard,
  GlassPill,
  GlassSurface,
} from '../../src/components/glass';
import { CrewStatusStrip } from '../../src/components/CrewStatusStrip';
import {
  ScaleInCircle,
  StreakFirePulse,
  SweepingProgressRing,
} from '../../src/components/GamificationEffects';
import { Rise } from '../../src/components/Rise';
import { useAppStore } from '../../src/store/useAppStore';
import { exerciseRepo } from '../../src/db/repos';
import { Exercise, ReadinessMode } from '../../src/types/models';
import { CREW_JAMS_PLAYLIST } from '../../src/services/music';
import { CREW_IMAGES } from '../../src/utils/media';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const READINESS_OPTIONS: { id: ReadinessMode; label: string }[] = [
  { id: 'protect', label: 'Protect' },
  { id: 'maintain', label: 'Maintain' },
  { id: 'progress', label: 'Progress' },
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
    liveSession,
    setReadiness,
    cheerMember,
    cheerAllCrew,
    sendCrewNote,
    triggerYoke,
    toggleJamPlay,
    nextJam,
    startLiveSession,
  } = useAppStore();

  const [todayExercises, setTodayExercises] = useState<Exercise[]>([]);
  const [selectedCrewIds, setSelectedCrewIds] = useState<string[]>([]);
  const [shareJam, setShareJam] = useState(true);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [gateHint, setGateHint] = useState<string | null>(null);
  const nextRoutine = routines[0];

  const isAtGym = activePlace?.id !== 'place-home';
  const canCrewPush = isAtGym || Boolean(liveSession);

  useEffect(() => {
    if (!nextRoutine) return;
    exerciseRepo.getByIds(nextRoutine.exerciseIds).then(setTodayExercises);
  }, [nextRoutine?.id]);

  const doneDays = Math.min(settings.weeklyGoal, weeklyDoneCount);
  const currentJam = CREW_JAMS_PLAYLIST[jamIdx % CREW_JAMS_PLAYLIST.length];
  const visibleBlocks = (appearance.todayBlocks || []).filter((b) => b.visible);

  const toggleSelectCrew = (id: string) => {
    setSelectedCrewIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllCrew = () => {
    if (selectedCrewIds.length === crew.length) {
      setSelectedCrewIds([]);
    } else {
      setSelectedCrewIds(crew.map((m) => m.id));
    }
  };

  const handleCrewAction = async (action: 'push' | 'gym' | 'note') => {
    const targets = selectedCrewIds.length > 0 ? selectedCrewIds : crew.slice(0, 1).map((c) => c.id);
    if (action === 'push') {
      if (!canCrewPush) {
        setGateHint('Switch Place to Local Gym or start a workout to push Crew.');
        setTimeout(() => setGateHint(null), 3000);
        return;
      }
      if (targets.length > 1) {
        await cheerAllCrew();
      } else if (targets[0]) {
        await cheerMember(targets[0]);
      }
    } else if (action === 'gym') {
      if (!isAtGym) {
        setGateHint('Check into Local Gym (top bar) to send a Come to Gym invite.');
        setTimeout(() => setGateHint(null), 3000);
        return;
      }
      await triggerYoke(`Invited Crew to ${activePlace?.name || 'Local Gym'}!`, 15);
    } else {
      setNoteText('');
      setNoteModalOpen(true);
    }
  };

  const isVisible = (id: string) => visibleBlocks.some((b) => b.id === id);

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 112,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header with Glass Surface + Orchid Streak Pill + Staggered Circular Buttons */}
          <Rise index={0}>
            <GlassSurface style={styles.headerGlass}>
              <View style={styles.rowGap8}>
                <Text
                  style={[
                    isCompact ? TYPOGRAPHY.displayLgMobile : TYPOGRAPHY.headlineLg,
                    { color: colors.text },
                  ]}
                >
                  Today
                </Text>
                {appearance.showStreak !== false && (
                  <GlassPill
                    label={`${settings.streakDays}d`}
                    active
                    tone="orchid"
                    icon={
                      <StreakFirePulse>
                        <Flame size={12} color={colors.deepPurple} />
                      </StreakFirePulse>
                    }
                    onPress={() => router.push('/awards')}
                  />
                )}
                <GlassPill
                  label={activePlace?.name || 'Local Gym'}
                  icon={<MapPin size={12} color={colors.lavender} />}
                  onPress={() => router.push('/places')}
                />
              </View>

              <View style={styles.rowGap8}>
                <ScaleInCircle index={0}>
                  <TouchableOpacity
                    onPress={() => router.push('/personalize')}
                    style={[
                      styles.iconCircle,
                      { backgroundColor: colors.card, borderColor: colors.softEdge },
                    ]}
                  >
                    <SlidersHorizontal size={16} color={colors.text} />
                  </TouchableOpacity>
                </ScaleInCircle>
                <ScaleInCircle index={1}>
                  <TouchableOpacity
                    onPress={() => router.push('/profile')}
                    style={[styles.avatarHeader, { borderColor: colors.lavender }]}
                  >
                    <Image source={CREW_IMAGES.maya} style={styles.avatarHeaderImg} />
                  </TouchableOpacity>
                </ScaleInCircle>
              </View>
            </GlassSurface>
          </Rise>

          {/* Gamification Status Strip + Particle Burst */}
          {isVisible('elo_pill') && appearance.showXpStrip !== false && (
            <Rise index={1}>
              <CrewStatusStrip rightLabel="Alex pushed you" />
            </Rise>
          )}

          {/* Hero Session Card (Single Lime Focal Point: Start Workout) */}
          {isVisible('session_hero') && (
            <Rise index={2}>
              <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 14 }}>
                {isVisible('readiness_pill') && (
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.segmentWrap,
                        { backgroundColor: colors.glassNeutral, borderColor: colors.softEdge },
                      ]}
                    >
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
                                backgroundColor: active ? colors.lavender : 'transparent',
                              },
                            ]}
                          >
                            <Text
                              style={[
                                TYPOGRAPHY.labelSm,
                                { color: active ? colors.deepPurple : colors.muted },
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.lavender }]}>
                      ROTATION A
                    </Text>
                  </View>
                )}

                <View style={styles.rowBetween}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[TYPOGRAPHY.headlineLg, { color: colors.text }]}>
                      {nextRoutine?.name || 'Push A'}{' '}
                      <Text style={[TYPOGRAPHY.tabular, { color: colors.muted, fontWeight: '500' }]}>
                        35 min · {todayExercises.length || 3} moves
                      </Text>
                    </Text>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: colors.muted }]}>
                      {(nextRoutine?.muscles || ['Chest', 'Shoulders', 'Triceps']).join(', ')} ·{' '}
                      {activePlace?.name || 'Local Gym'}
                    </Text>
                  </View>
                  <ScaleInCircle index={2}>
                    <TouchableOpacity
                      onPress={() => router.push('/(tabs)/train')}
                      style={[
                        styles.bodyIconBtn,
                        { backgroundColor: colors.glassNeutral, borderColor: colors.softEdge },
                      ]}
                    >
                      <Accessibility size={18} color={colors.lavender} />
                    </TouchableOpacity>
                  </ScaleInCircle>
                </View>

                <View style={{ gap: 8 }}>
                  <GlassButton
                    label="Start Workout"
                    variant="primary"
                    icon={<Play size={15} color={colors.deepPurple} fill={colors.deepPurple} />}
                    onPress={() => router.push('/(tabs)/train')}
                  />
                  <GlassButton
                    label="Enter Grind Zone (Focus Mode)"
                    variant="secondary"
                    icon={<Zap size={15} color={colors.orchid} />}
                    onPress={() => {
                      if (todayExercises.length > 0) {
                        startLiveSession(
                          nextRoutine?.name || 'Push A',
                          todayExercises,
                          nextRoutine?.id || null
                        );
                        router.push('/session?grind=1');
                      } else {
                        router.push('/(tabs)/train');
                      }
                    }}
                  />
                </View>
              </GlassCard>
            </Rise>
          )}

          {/* Your Crew: Sweeping Progress Rings + Orchid Push + Zero-Red Week Dots */}
          {isVisible('crew_strip') && (
            <Rise index={3}>
              <GlassCard style={{ padding: cardPadding, gap: 14 }}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowGap8}>
                    <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>Your Crew</Text>
                    <Text style={[TYPOGRAPHY.labelMd, TYPOGRAPHY.tabular, { color: colors.lavender }]}>
                      {doneDays} / {settings.weeklyGoal}
                    </Text>
                  </View>
                  <GlassPill label="Select All" onPress={handleSelectAllCrew} />
                </View>

                <View style={styles.crewGrid}>
                  {crew.map((member, idx) => {
                    const avatarSrc =
                      CREW_IMAGES[member.avatarKey as keyof typeof CREW_IMAGES] || CREW_IMAGES.alex;
                    const selected = selectedCrewIds.includes(member.id);
                    const onTrack = member.sessionsDone >= member.weeklyGoal;
                    const ringRatio = member.sessionsDone / Math.max(1, member.weeklyGoal);
                    const ringColor = selected
                      ? colors.lime
                      : onTrack
                      ? colors.orchid
                      : colors.lavender;

                    return (
                      <TouchableOpacity
                        key={member.id}
                        activeOpacity={0.85}
                        onPress={() => toggleSelectCrew(member.id)}
                        style={styles.crewMember}
                      >
                        <ScaleInCircle index={idx + 3}>
                          <SweepingProgressRing
                            size={58}
                            strokeWidth={2.8}
                            progress={ringRatio}
                            color={ringColor}
                          >
                            <Image source={avatarSrc} style={styles.crewAvatar} />
                          </SweepingProgressRing>
                        </ScaleInCircle>
                        <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                          {member.name}
                        </Text>
                        <Text
                          style={[
                            TYPOGRAPHY.labelSm,
                            TYPOGRAPHY.tabular,
                            { color: member.cheered ? colors.orchid : colors.muted },
                          ]}
                        >
                          {member.cheered ? 'Pushed ✓' : `${member.sessionsDone}/${member.weeklyGoal}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.crewActionRow}>
                  <TouchableOpacity
                    onPress={() => handleCrewAction('push')}
                    activeOpacity={0.85}
                    style={[
                      styles.crewActionBtn,
                      {
                        backgroundColor: canCrewPush ? colors.orchid : colors.glassNeutral,
                        opacity: canCrewPush ? 1 : 0.55,
                      },
                    ]}
                  >
                    <Flame size={13} color={canCrewPush ? colors.deepPurple : colors.muted} />
                    <Text
                      style={[
                        TYPOGRAPHY.labelSm,
                        { color: canCrewPush ? colors.deepPurple : colors.muted },
                      ]}
                    >
                      Push (1/d)
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleCrewAction('gym')}
                    activeOpacity={0.85}
                    style={[
                      styles.crewActionBtn,
                      {
                        backgroundColor: colors.glassNeutral,
                        borderColor: colors.softEdge,
                        borderWidth: 1,
                        opacity: isAtGym ? 1 : 0.55,
                      },
                    ]}
                  >
                    <Dumbbell size={13} color={colors.lavender} />
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Come to Gym</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleCrewAction('note')}
                    activeOpacity={0.85}
                    style={[
                      styles.crewActionBtn,
                      {
                        backgroundColor: colors.glassNeutral,
                        borderColor: colors.softEdge,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <MessageSquare size={13} color={colors.lavender} />
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Note</Text>
                  </TouchableOpacity>
                </View>

                {gateHint && (
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.orchid, textAlign: 'center' }]}>
                    {gateHint}
                  </Text>
                )}

                <View style={[styles.weekRow, { borderTopColor: colors.softEdge }]}>
                  {WEEK_DAYS.map((day, idx) => {
                    const done = idx < weeklyDoneCount;
                    const isToday = idx === 4 && !done;
                    return (
                      <View key={idx} style={styles.dayCol}>
                        <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>{day}</Text>
                        <ScaleInCircle index={idx}>
                          <View
                            style={[
                              styles.dayDot,
                              {
                                backgroundColor: done ? colors.lime : colors.glassNeutral,
                                borderColor: done
                                  ? colors.lime
                                  : isToday
                                  ? colors.lavender
                                  : colors.softEdge,
                              },
                            ]}
                          >
                            {done ? (
                              <Check size={13} color={colors.deepPurple} strokeWidth={3} />
                            ) : (
                              <Text
                                style={[
                                  TYPOGRAPHY.labelSm,
                                  { color: isToday ? colors.lavender : colors.muted },
                                ]}
                              >
                                {isToday ? '5' : '·'}
                              </Text>
                            )}
                          </View>
                        </ScaleInCircle>
                      </View>
                    );
                  })}
                </View>
              </GlassCard>
            </Rise>
          )}

          {/* Crew Jams Mini-Player */}
          {isVisible('music_strip') && (
            <Rise index={4}>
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
                <ScaleInCircle index={0}>
                  <TouchableOpacity
                    onPress={toggleJamPlay}
                    style={[styles.playCircle, { backgroundColor: colors.lavender }]}
                  >
                    {jamPlaying ? (
                      <Pause size={14} color={colors.deepPurple} />
                    ) : (
                      <Play size={14} color={colors.deepPurple} />
                    )}
                  </TouchableOpacity>
                </ScaleInCircle>

                <View style={{ flex: 1 }}>
                  <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]} numberOfLines={1}>
                    {currentJam.title}
                  </Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]} numberOfLines={1}>
                    Crew Jams · {currentJam.bpm} BPM
                  </Text>
                </View>

                <View style={styles.rowGap8}>
                  <TouchableOpacity onPress={nextJam} style={styles.nextBtn}>
                    <SkipForward size={15} color={colors.muted} />
                  </TouchableOpacity>
                  <GlassPill
                    label={shareJam ? 'Shared' : 'Share'}
                    active={shareJam}
                    tone="lavender"
                    onPress={() => setShareJam((v) => !v)}
                  />
                </View>
              </GlassCard>
            </Rise>
          )}

          {/* Recent Sessions (Lavender stats accents) */}
          <Rise index={5}>
            <GlassCard style={{ padding: cardPadding, gap: 12 }}>
              {recentSessions.slice(0, 3).map((sess, i) => (
                <View
                  key={sess.id}
                  style={[
                    styles.recentRow,
                    i > 0 && { borderTopWidth: 1, borderTopColor: colors.softEdge, paddingTop: 12 },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>{sess.title}</Text>
                    <Text style={[TYPOGRAPHY.bodySm, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                      {new Date(sess.dateIso).toLocaleDateString()} · {sess.setsCompleted} sets
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.monoMd, TYPOGRAPHY.tabular, { color: colors.lavender }]}>
                    {Math.round(sess.totalVolumeKg).toLocaleString()} {settings.unit}
                  </Text>
                </View>
              ))}
            </GlassCard>
          </Rise>
        </ScrollView>

        {/* Send Note Glass Sheet Modal */}
        <Modal visible={noteModalOpen} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <GlassSurface style={styles.modalSheet}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]}>
                  Send Crew Note
                </Text>
                <TouchableOpacity onPress={() => setNoteModalOpen(false)}>
                  <X size={20} color={colors.text} />
                </TouchableOpacity>
              </View>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                To:{' '}
                {selectedCrewIds.length > 0
                  ? crew
                      .filter((c) => selectedCrewIds.includes(c.id))
                      .map((c) => c.name)
                      .join(', ')
                  : crew[0]?.name || 'Alex'}
              </Text>
              <TextInput
                value={noteText}
                onChangeText={setNoteText}
                placeholder="e.g. Hitting chest at 6 PM, join in!"
                placeholderTextColor={colors.muted}
                multiline
                style={[
                  TYPOGRAPHY.bodyMd,
                  {
                    color: colors.text,
                    backgroundColor: colors.card,
                    borderColor: colors.softEdge,
                    borderWidth: 1,
                    borderRadius: RADII.md,
                    padding: 12,
                    minHeight: 84,
                    textAlignVertical: 'top',
                  },
                ]}
              />
              <GlassButton
                label="Send Note (+10 XP)"
                variant="orchid"
                onPress={async () => {
                  const targetId = selectedCrewIds[0] || crew[0]?.id;
                  if (targetId && noteText.trim()) {
                    await sendCrewNote(targetId, noteText.trim());
                  }
                  setNoteModalOpen(false);
                }}
              />
            </GlassSurface>
          </View>
        </Modal>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  headerGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
  },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHeader: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  avatarHeaderImg: { width: '100%', height: '100%' },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  bodyIconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crewGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  crewMember: { alignItems: 'center', gap: 5, flex: 1 },
  crewAvatar: { width: 48, height: 48, borderRadius: RADII.pill },
  crewActionRow: { flexDirection: 'row', gap: 8 },
  crewActionBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  dayCol: { alignItems: 'center', gap: 6 },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: { padding: 6 },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  modalSheet: {
    padding: 18,
    gap: 12,
    borderRadius: 24,
  },
});
