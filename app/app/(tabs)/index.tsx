import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Play,
  Pause,
  SkipForward,
  SlidersHorizontal,
  Flame,
  Check,
  MapPin,
  Dumbbell,
  MessageSquare,
  X,
  Zap,
} from 'lucide-react-native';
import { RADII, SPACING, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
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
  const { width, pagePadding, cardPadding, cardGap, isCompact } = useResponsive();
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
  const isVisible = (id: string) => visibleBlocks.some((b) => b.id === id);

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
        setGateHint('Check into Local Gym or start a workout to push Crew.');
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

  // Hero carousel geometry: peek next card 20pt from right when >1 routine exists
  const containerW = Math.min(width, 440);
  const contentW = containerW - pagePadding * 2;
  const hasMultipleRoutines = routines.length > 1;
  const heroCardW = hasMultipleRoutines ? contentW - 30 : contentW;

  const renderHeroCard = (rt: typeof routines[number], idx: number) => {
    const isPrimary = idx === 0;
    const moveCount = isPrimary ? todayExercises.length || rt.exerciseIds.length : rt.exerciseIds.length;
    return (
      <View
        key={rt.id}
        style={[
          styles.heroOuter,
          { width: heroCardW, marginTop: 12 },
        ]}
      >
        {/* Inner clipped gradient card */}
        <View style={styles.heroClip}>
          <LinearGradient
            colors={[colors.accentStart, colors.accentEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {/* Dark scrim behind light text on pink/coral gradient */}
          <LinearGradient
            pointerEvents="none"
            colors={[colors.heroScrimTop, colors.heroScrimBottom]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.heroBody}>
            {isPrimary && isVisible('readiness_pill') && (
              <View style={styles.segmentWrap}>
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
                          backgroundColor: active
                            ? colors.text
                            : 'rgba(14, 16, 18, 0.38)',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.labelSm,
                          { color: active ? colors.bg : colors.text },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <View style={{ gap: SPACING.xs }}>
              <Text
                style={[
                  isCompact ? TYPOGRAPHY.displayLgMobile : TYPOGRAPHY.displayLg,
                  { color: colors.text },
                ]}
                numberOfLines={1}
              >
                {rt.name}
              </Text>
              <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text, opacity: 0.88 }]}>
                {rt.muscles.join(', ')} · {moveCount} moves · {activePlace?.name || 'Local Gym'}
              </Text>
            </View>

            <View style={styles.heroActions}>
              {isPrimary ? (
                <>
                  <TouchableOpacity
                    activeOpacity={0.86}
                    onPress={() => router.push('/(tabs)/train')}
                    style={[styles.heroPrimaryBtn, { backgroundColor: colors.text }]}
                  >
                    <Play size={15} color={colors.bg} fill={colors.bg} />
                    <Text style={[TYPOGRAPHY.labelLg, { color: colors.bg }]}>
                      Start Workout
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => {
                      if (todayExercises.length > 0) {
                        startLiveSession(rt.name, todayExercises, rt.id);
                        router.push('/session?grind=1');
                      } else {
                        router.push('/(tabs)/train');
                      }
                    }}
                    style={[styles.heroSecondaryBtn, { backgroundColor: 'rgba(14, 16, 18, 0.45)' }]}
                  >
                    <Zap size={14} color={colors.text} />
                    <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>Grind</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={async () => {
                    const list = await exerciseRepo.getByIds(rt.exerciseIds);
                    if (list.length > 0) {
                      startLiveSession(rt.name, list, rt.id);
                      router.push('/session');
                    }
                  }}
                  style={[styles.heroSecondaryBtn, { backgroundColor: 'rgba(14, 16, 18, 0.45)' }]}
                >
                  <Play size={14} color={colors.text} />
                  <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>Preview</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* OVERLAP 1: Solid Lime progress badge straddling top-right edge (outside overflow-hidden) */}
        {isPrimary && (
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push('/awards')}
            style={[
              styles.limeOverlapBadge,
              { backgroundColor: colors.progressLime },
            ]}
          >
            <Text style={[TYPOGRAPHY.labelSm, TYPOGRAPHY.tabular, { color: colors.onProgressLime }]}>
              {doneDays} / {settings.weeklyGoal} wk
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingTop: SPACING.md,
            paddingBottom: 112,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header (Floating Glass + Quiet Secondary Controls) */}
          <View style={{ paddingHorizontal: pagePadding, gap: cardGap }}>
            <Rise index={0}>
              <GlassSurface style={styles.headerGlass}>
                <View style={styles.rowGap8}>
                  <Text
                    style={[
                      isCompact ? TYPOGRAPHY.headlineLg : TYPOGRAPHY.displayLgMobile,
                      { color: colors.text },
                    ]}
                  >
                    Today
                  </Text>
                  <GlassPill
                    label={activePlace?.name || 'Local Gym'}
                    icon={<MapPin size={12} color={colors.muted} />}
                    onPress={() => router.push('/places')}
                  />
                </View>

                <View style={styles.rowGap8}>
                  <ScaleInCircle index={0}>
                    <TouchableOpacity
                      onPress={() => router.push('/personalize')}
                      style={[styles.iconCircle, { backgroundColor: colors.raisedSurface }]}
                    >
                      <SlidersHorizontal size={16} color={colors.muted} />
                    </TouchableOpacity>
                  </ScaleInCircle>
                  <ScaleInCircle index={1}>
                    <TouchableOpacity
                      onPress={() => router.push('/profile')}
                      style={styles.avatarHeader}
                    >
                      <Image source={CREW_IMAGES.maya} style={styles.avatarHeaderImg} />
                    </TouchableOpacity>
                  </ScaleInCircle>
                </View>
              </GlassSurface>
            </Rise>

            {isVisible('elo_pill') && appearance.showXpStrip !== false && (
              <Rise index={1}>
                <CrewStatusStrip rightLabel="Alex pushed you" />
              </Rise>
            )}
          </View>

          {/* LEVEL 1 ATTENTION: Hero Card(s) with 20pt side peek if >1 routine */}
          {isVisible('session_hero') && routines.length > 0 && (
            <Rise index={2}>
              {hasMultipleRoutines ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  decelerationRate="fast"
                  snapToInterval={heroCardW + 10}
                  contentContainerStyle={{
                    paddingHorizontal: pagePadding,
                    gap: 10,
                  }}
                >
                  {routines.slice(0, 3).map((rt, idx) => renderHeroCard(rt, idx))}
                </ScrollView>
              ) : (
                <View style={{ paddingHorizontal: pagePadding }}>
                  {renderHeroCard(routines[0], 0)}
                </View>
              )}
            </Rise>
          )}

          {/* OVERLAP 2: List panel sliding 24pt up over the bottom of the hero, radius 28 */}
          <View
            style={[
              styles.listPanel,
              {
                backgroundColor: colors.bg,
                paddingHorizontal: pagePadding,
                gap: cardGap,
                marginTop: isVisible('session_hero') ? -24 : cardGap,
              },
            ]}
          >
            {/* LEVEL 2 ATTENTION: Progress Rings (Lime ONLY for progress) & Crew */}
            {isVisible('crew_strip') && (
              <Rise index={3}>
                <GlassCard style={{ padding: cardPadding, gap: SPACING.md }}>
                  <View style={styles.rowBetween}>
                    <View style={styles.rowGap8}>
                      <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Your Crew</Text>
                      <Text
                        style={[
                          TYPOGRAPHY.labelMd,
                          TYPOGRAPHY.tabular,
                          { color: colors.progressLime },
                        ]}
                      >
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
                      const ringRatio = member.sessionsDone / Math.max(1, member.weeklyGoal);

                      return (
                        <TouchableOpacity
                          key={member.id}
                          activeOpacity={0.85}
                          onPress={() => toggleSelectCrew(member.id)}
                          style={styles.crewMember}
                        >
                          <ScaleInCircle index={idx}>
                            <SweepingProgressRing
                              size={56}
                              strokeWidth={3}
                              progress={ringRatio}
                              color={colors.progressLime}
                            >
                              <Image
                                source={avatarSrc}
                                style={[
                                  styles.crewAvatar,
                                  selected && { borderWidth: 2, borderColor: colors.text },
                                ]}
                              />
                            </SweepingProgressRing>
                          </ScaleInCircle>
                          <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                            {member.name}
                          </Text>
                          <Text
                            style={[
                              TYPOGRAPHY.bodySm,
                              TYPOGRAPHY.tabular,
                              { color: member.cheered ? colors.progressLime : colors.muted },
                            ]}
                          >
                            {member.cheered
                              ? 'Pushed'
                              : `${member.sessionsDone}/${member.weeklyGoal}`}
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
                          backgroundColor: colors.raisedSurface,
                          opacity: canCrewPush ? 1 : 0.5,
                        },
                      ]}
                    >
                      <Flame size={13} color={colors.muted} />
                      <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Push (1/d)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleCrewAction('gym')}
                      activeOpacity={0.85}
                      style={[
                        styles.crewActionBtn,
                        {
                          backgroundColor: colors.raisedSurface,
                          opacity: isAtGym ? 1 : 0.5,
                        },
                      ]}
                    >
                      <Dumbbell size={13} color={colors.muted} />
                      <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Come to Gym</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleCrewAction('note')}
                      activeOpacity={0.85}
                      style={[styles.crewActionBtn, { backgroundColor: colors.raisedSurface }]}
                    >
                      <MessageSquare size={13} color={colors.muted} />
                      <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Note</Text>
                    </TouchableOpacity>
                  </View>

                  {gateHint && (
                    <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, textAlign: 'center' }]}>
                      {gateHint}
                    </Text>
                  )}

                  {/* Weekly Progress Dots (Lime ONLY for completed progress) */}
                  <View style={[styles.weekRow, { borderTopColor: colors.softEdge }]}>
                    {WEEK_DAYS.map((day, idx) => {
                      const done = idx < weeklyDoneCount;
                      const isToday = idx === 4 && !done;
                      return (
                        <View key={idx} style={styles.dayCol}>
                          <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>{day}</Text>
                          <View
                            style={[
                              styles.dayDot,
                              {
                                backgroundColor: done
                                  ? colors.progressLime
                                  : colors.glassNeutral,
                              },
                            ]}
                          >
                            {done ? (
                              <Check size={13} color={colors.onProgressLime} strokeWidth={3} />
                            ) : (
                              <Text
                                style={[
                                  TYPOGRAPHY.labelSm,
                                  { color: isToday ? colors.text : colors.muted },
                                ]}
                              >
                                {isToday ? '5' : '·'}
                              </Text>
                            )}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </GlassCard>
              </Rise>
            )}

            {/* LEVEL 3 ATTENTION: Crew Jams (Smaller, darker, muted text) */}
            {isVisible('music_strip') && (
              <Rise index={4}>
                <GlassCard
                  style={{
                    minHeight: 54,
                    paddingHorizontal: SPACING.md,
                    paddingVertical: SPACING.sm,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: SPACING.sm,
                  }}
                >
                  <TouchableOpacity
                    onPress={toggleJamPlay}
                    style={[styles.playCircle, { backgroundColor: colors.raisedSurface }]}
                  >
                    {jamPlaying ? (
                      <Pause size={14} color={colors.muted} />
                    ) : (
                      <Play size={14} color={colors.muted} />
                    )}
                  </TouchableOpacity>

                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]} numberOfLines={1}>
                      {currentJam.title}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]} numberOfLines={1}>
                      Crew Jams · {currentJam.bpm} BPM
                    </Text>
                  </View>

                  <View style={styles.rowGap8}>
                    <TouchableOpacity onPress={nextJam} style={styles.nextBtn}>
                      <SkipForward size={14} color={colors.muted} />
                    </TouchableOpacity>
                    <GlassPill
                      label={shareJam ? 'Shared' : 'Share'}
                      onPress={() => setShareJam((v) => !v)}
                    />
                  </View>
                </GlassCard>
              </Rise>
            )}

            {/* LEVEL 3 ATTENTION: Recent Sessions (Smaller, darker, muted) */}
            <Rise index={5}>
              <GlassCard style={{ padding: cardPadding, gap: SPACING.md }}>
                {recentSessions.slice(0, 3).map((sess, i) => (
                  <View
                    key={sess.id}
                    style={[
                      styles.recentRow,
                      i > 0 && { borderTopWidth: 0.5, borderTopColor: colors.softEdge, paddingTop: SPACING.md },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>{sess.title}</Text>
                      <Text style={[TYPOGRAPHY.bodySm, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                        {new Date(sess.dateIso).toLocaleDateString()} · {sess.setsCompleted} sets
                      </Text>
                    </View>
                    <Text style={[TYPOGRAPHY.monoSm, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                      {Math.round(sess.totalVolumeKg).toLocaleString()} {settings.unit}
                    </Text>
                  </View>
                ))}
              </GlassCard>
            </Rise>
          </View>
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
                placeholder="e.g. Hitting chest at 6 PM"
                placeholderTextColor={colors.muted}
                multiline
                style={[
                  TYPOGRAPHY.bodyMd,
                  {
                    color: colors.text,
                    backgroundColor: colors.surface,
                    borderRadius: RADII.md,
                    padding: SPACING.md,
                    minHeight: 84,
                    textAlignVertical: 'top',
                  },
                ]}
              />
              <GlassButton
                label="Send Note (+10 XP)"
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
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
  },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHeader: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  avatarHeaderImg: { width: '100%', height: '100%' },
  heroOuter: {
    position: 'relative',
  },
  heroClip: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  heroBody: {
    padding: SPACING.lg,
    paddingBottom: 40, // Matches 24pt list overlap so nothing is hidden
    gap: SPACING.md,
  },
  limeOverlapBadge: {
    position: 'absolute',
    top: -12,
    right: 16,
    zIndex: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  segmentWrap: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderRadius: RADII.md,
    gap: 4,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.sm,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  heroPrimaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  heroSecondaryBtn: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  listPanel: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: SPACING.lg,
    zIndex: 5,
  },
  crewGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  crewMember: { alignItems: 'center', gap: 5, flex: 1 },
  crewAvatar: { width: 46, height: 46, borderRadius: RADII.pill },
  crewActionRow: { flexDirection: 'row', gap: SPACING.sm },
  crewActionBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    borderTopWidth: 0.5,
  },
  dayCol: { alignItems: 'center', gap: 6 },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 34,
    height: 34,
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
    padding: SPACING.lg,
    gap: SPACING.md,
    borderRadius: RADII.sheet,
  },
});
