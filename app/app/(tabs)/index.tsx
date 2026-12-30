import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  ArrowUpRight,
  Award,
  Check,
  Dumbbell,
  Flame,
  MapPin,
  MessageSquare,
  Pause,
  Play,
  SkipForward,
  SlidersHorizontal,
  TrendingUp,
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
import {
  CheckmarkDraw,
  NumberOdometer,
  TextDecode,
} from '../../src/components/motion';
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

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function TodayScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap, isCompact } = useResponsive();
  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const {
    ready,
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
  const [loadingExercises, setLoadingExercises] = useState(false);
  const [exerciseError, setExerciseError] = useState<string | null>(null);
  const [selectedCrewIds, setSelectedCrewIds] = useState<string[]>([]);
  const [shareJam, setShareJam] = useState(true);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [gateHint, setGateHint] = useState<string | null>(null);

  const nextRoutine = routines[0];
  const isAtGym = activePlace?.id !== 'place-home';
  const canCrewPush = isAtGym || Boolean(liveSession);

  useEffect(() => {
    if (!nextRoutine) {
      setTodayExercises([]);
      return;
    }
    let mounted = true;
    setLoadingExercises(true);
    setExerciseError(null);
    exerciseRepo
      .getByIds(nextRoutine.exerciseIds)
      .then((list) => {
        if (mounted) setTodayExercises(list);
      })
      .catch(() => {
        if (mounted) setExerciseError('Could not load routine moves.');
      })
      .finally(() => {
        if (mounted) setLoadingExercises(false);
      });
    return () => {
      mounted = false;
    };
  }, [nextRoutine?.id]);

  const doneDays = Math.min(settings.weeklyGoal, weeklyDoneCount);
  const currentJam = CREW_JAMS_PLAYLIST[jamIdx % CREW_JAMS_PLAYLIST.length];
  const visibleBlocks = (appearance.todayBlocks || []).filter((b) => b.visible);
  const isVisible = (id: string) => visibleBlocks.some((b) => b.id === id);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  const toggleSelectCrew = (id: string) => {
    triggerHaptic();
    setSelectedCrewIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllCrew = () => {
    triggerHaptic();
    if (selectedCrewIds.length === crew.length) {
      setSelectedCrewIds([]);
    } else {
      setSelectedCrewIds(crew.map((m) => m.id));
    }
  };

  const handleCrewAction = async (action: 'push' | 'gym' | 'note') => {
    triggerHaptic();
    const targets =
      selectedCrewIds.length > 0 ? selectedCrewIds : crew.slice(0, 1).map((c) => c.id);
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
        setGateHint('Check into Local Gym to send a Come to Gym invite.');
        setTimeout(() => setGateHint(null), 3000);
        return;
      }
      await triggerYoke(`Invited Crew to ${activePlace?.name || 'Local Gym'}`, 15);
    } else {
      setNoteText('');
      setNoteModalOpen(true);
    }
  };

  const moveCount = nextRoutine
    ? todayExercises.length || nextRoutine.exerciseIds.length
    : 0;
  const lastSession = recentSessions[0];
  const sparkHeights = [18, 28, 22, 36, 30, 42, 34];

  if (!ready) {
    return (
      <GlassCanvas>
        <View style={styles.centerState}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[TYPOGRAPHY.bodyMd, { color: colors.muted }]}>Loading Today</Text>
        </View>
      </GlassCanvas>
    );
  }

  return (
    <GlassCanvas scrollY={scrollY}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Animated.ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: SPACING.xs,
            paddingBottom: 108,
            gap: SPACING.md,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Floating Top Header Bar (44-48pt circular glass buttons + avatar over #101A10 glow) */}
          <Rise index={0}>
            <View style={styles.topHeader}>
              <TouchableOpacity
                activeOpacity={0.84}
                onPress={() => {
                  triggerHaptic();
                  router.push('/places');
                }}
                accessibilityLabel="Active gym place"
              >
                <GlassSurface style={styles.circleGlassBtn}>
                  <MapPin size={18} color={colors.accent} />
                </GlassSurface>
              </TouchableOpacity>

              <View style={styles.topRightCluster}>
                <ScaleInCircle index={0}>
                  <TouchableOpacity
                    activeOpacity={0.84}
                    onPress={() => {
                      triggerHaptic();
                      router.push('/awards');
                    }}
                    accessibilityLabel="Crew awards"
                  >
                    <GlassSurface style={styles.circleGlassBtn}>
                      <Award size={18} color={colors.text} />
                    </GlassSurface>
                  </TouchableOpacity>
                </ScaleInCircle>

                <ScaleInCircle index={1}>
                  <TouchableOpacity
                    activeOpacity={0.84}
                    onPress={() => {
                      triggerHaptic();
                      router.push('/personalize');
                    }}
                    accessibilityLabel="Appearance studio"
                  >
                    <GlassSurface style={styles.circleGlassBtn}>
                      <SlidersHorizontal size={18} color={colors.text} />
                    </GlassSurface>
                  </TouchableOpacity>
                </ScaleInCircle>

                <ScaleInCircle index={2}>
                  <TouchableOpacity
                    activeOpacity={0.84}
                    onPress={() => {
                      triggerHaptic();
                      router.push('/profile');
                    }}
                    accessibilityLabel="Profile"
                    style={[styles.avatarCircle, { borderColor: colors.softEdge }]}
                  >
                    <Image source={CREW_IMAGES.maya} style={styles.avatarImg} />
                  </TouchableOpacity>
                </ScaleInCircle>
              </View>
            </View>
          </Rise>

          {/* Compact Muted Greeting + Bold Display Heading */}
          <Rise index={1}>
            <View style={styles.greetingRow}>
              <View style={{ flex: 1, gap: SPACING.xs }}>
                <TextDecode
                  text={getGreeting()}
                  style={TYPOGRAPHY.bodyMd}
                  color={colors.muted}
                />
                <TextDecode
                  text="Today"
                  style={isCompact ? TYPOGRAPHY.headlineLg : TYPOGRAPHY.displayLg}
                  color={colors.text}
                />
              </View>

              <GlassSurface style={styles.placeGlassPill}>
                <TouchableOpacity
                  activeOpacity={0.84}
                  onPress={() => router.push('/places')}
                  style={styles.placePillInner}
                >
                  <View style={[styles.liveDot, { backgroundColor: colors.accent }]} />
                  <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                    {activePlace?.name || 'Local Gym'}
                  </Text>
                </TouchableOpacity>
              </GlassSurface>
            </View>
          </Rise>

          {/* Dominant Electric Lime Hero Card (#B7FF00 with #050706 typography) */}
          {isVisible('session_hero') && (
            <Rise index={2}>
              {nextRoutine ? (
                <View style={styles.heroShadow}>
                  <View style={[styles.heroCard, { backgroundColor: colors.accent }]}>
                    <View style={styles.heroTopRow}>
                      <View style={styles.heroLabelGroup}>
                        <Text style={[TYPOGRAPHY.labelMd, { color: colors.onAccent }]}>
                          Next Session · {nextRoutine.muscles.slice(0, 2).join(' & ')}
                        </Text>
                        <View
                          style={[
                            styles.heroBadgePill,
                            { backgroundColor: colors.onAccent },
                          ]}
                        >
                          <Text
                            style={[
                              TYPOGRAPHY.labelSm,
                              TYPOGRAPHY.tabular,
                              { color: colors.accent },
                            ]}
                          >
                            {doneDays}/{settings.weeklyGoal} wk
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => {
                          triggerHaptic();
                          router.push('/(tabs)/train');
                        }}
                        accessibilityLabel="Open train planner"
                        style={[styles.heroArrowBtn, { backgroundColor: colors.lightTile }]}
                      >
                        <ArrowUpRight size={20} color={colors.onLightTile} strokeWidth={2.2} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.heroMiddleRow}>
                      <View style={{ flex: 1, gap: SPACING.xs }}>
                        <Text
                          numberOfLines={2}
                          style={[
                            isCompact ? TYPOGRAPHY.headlineLg : TYPOGRAPHY.displayLg,
                            { color: colors.onAccent },
                          ]}
                        >
                          {nextRoutine.name}
                        </Text>
                        <Text
                          style={[
                            TYPOGRAPHY.bodyMd,
                            TYPOGRAPHY.tabular,
                            { color: colors.onAccent, opacity: 0.78 },
                          ]}
                        >
                          {loadingExercises
                            ? 'Loading moves...'
                            : exerciseError
                            ? exerciseError
                            : `${moveCount} moves · ${settings.readiness}`}
                        </Text>
                      </View>

                      {/* Compact 7-day bar sparkline */}
                      <View style={styles.sparklineRow}>
                        {sparkHeights.map((h, i) => {
                          const activeBar = i < weeklyDoneCount;
                          return (
                            <View
                              key={i}
                              style={[
                                styles.sparkBar,
                                {
                                  height: h,
                                  backgroundColor: colors.onAccent,
                                  opacity: activeBar ? 0.92 : 0.22,
                                },
                              ]}
                            />
                          );
                        })}
                      </View>
                    </View>

                    {isVisible('readiness_pill') && (
                      <View style={styles.readinessRow}>
                        {READINESS_OPTIONS.map((opt) => {
                          const active = settings.readiness === opt.id;
                          return (
                            <TouchableOpacity
                              key={opt.id}
                              activeOpacity={0.85}
                              onPress={() => {
                                triggerHaptic();
                                setReadiness(opt.id);
                              }}
                              style={[
                                styles.readinessChip,
                                {
                                  backgroundColor: active
                                    ? colors.onAccent
                                    : 'rgba(5, 7, 6, 0.10)',
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  TYPOGRAPHY.labelSm,
                                  { color: active ? colors.accent : colors.onAccent },
                                ]}
                              >
                                {opt.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}

                    <View style={styles.heroActions}>
                      <TouchableOpacity
                        activeOpacity={0.86}
                        onPress={() => {
                          triggerHaptic();
                          router.push('/(tabs)/train');
                        }}
                        style={[styles.heroStartBtn, { backgroundColor: colors.onAccent }]}
                      >
                        <Play size={15} color={colors.accent} fill={colors.accent} />
                        <Text style={[TYPOGRAPHY.labelLg, { color: colors.accent }]}>
                          Start Workout
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.86}
                        onPress={() => {
                          triggerHaptic();
                          if (todayExercises.length > 0) {
                            startLiveSession(nextRoutine.name, todayExercises, nextRoutine.id);
                            router.push('/session?grind=1');
                          } else {
                            router.push('/(tabs)/train');
                          }
                        }}
                        style={[
                          styles.heroGrindBtn,
                          { backgroundColor: 'rgba(5, 7, 6, 0.12)' },
                        ]}
                      >
                        <Zap size={15} color={colors.onAccent} />
                        <Text style={[TYPOGRAPHY.labelLg, { color: colors.onAccent }]}>
                          Grind
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ) : (
                <GlassCard style={{ padding: cardPadding, gap: SPACING.md }}>
                  <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>
                    No routine queued
                  </Text>
                  <Text style={[TYPOGRAPHY.bodyMd, { color: colors.muted }]}>
                    Pick a muscle group or split in Train to start.
                  </Text>
                  <GlassButton
                    label="Open Train"
                    onPress={() => router.push('/(tabs)/train')}
                  />
                </GlassCard>
              )}
            </Rise>
          )}

          {/* 2x2 Asymmetric Bento Stat Grid */}
          <Rise index={3}>
            <View style={{ gap: cardGap }}>
              <View style={[styles.bentoRow, { gap: cardGap }]}>
                {/* Tile 1: Dark Gradient Tile — Consistency ELO */}
                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => router.push('/awards')}
                  style={{ flex: 1 }}
                >
                  <GlassCard style={[styles.bentoTile, { padding: cardPadding }]}>
                    <View style={styles.bentoTop}>
                      <View
                        style={[
                          styles.bentoIconCircle,
                          { backgroundColor: colors.glassNeutral },
                        ]}
                      >
                        <TrendingUp size={16} color={colors.text} />
                      </View>
                      <View style={[styles.trendPill, { backgroundColor: colors.accent }]}>
                        <Text style={[TYPOGRAPHY.labelSm, { color: colors.onAccent }]}>
                          #3 Crew
                        </Text>
                      </View>
                    </View>
                    <View style={{ gap: SPACING.xs }}>
                      <NumberOdometer
                        value={settings.elo}
                        style={TYPOGRAPHY.headlineLg}
                        color={colors.text}
                      />
                      <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                        Consistency ELO
                      </Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>

                {/* Tile 2: High-Contrast Light Tile (#F4F7F2, #050706 text) — Weekly Goal */}
                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => router.push('/(tabs)/progress')}
                  style={{ flex: 1 }}
                >
                  <GlassCard variant="light" style={[styles.bentoTile, { padding: cardPadding }]}>
                    <View style={styles.bentoTop}>
                      <View
                        style={[
                          styles.bentoIconCircle,
                          { backgroundColor: 'rgba(5, 7, 6, 0.08)' },
                        ]}
                      >
                        <Flame size={16} color={colors.onLightTile} />
                      </View>
                      <View style={[styles.trendPill, { backgroundColor: colors.onLightTile }]}>
                        <Text
                          style={[
                            TYPOGRAPHY.labelSm,
                            TYPOGRAPHY.tabular,
                            { color: colors.lightTile },
                          ]}
                        >
                          {settings.streakDays}d streak
                        </Text>
                      </View>
                    </View>
                    <View style={{ gap: SPACING.xs }}>
                      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                        <NumberOdometer
                          value={doneDays}
                          style={TYPOGRAPHY.headlineLg}
                          color={colors.onLightTile}
                        />
                        <Text
                          style={[
                            TYPOGRAPHY.headlineLg,
                            TYPOGRAPHY.tabular,
                            { color: colors.onLightTile },
                          ]}
                        >
                          /{settings.weeklyGoal}
                        </Text>
                      </View>
                      <Text
                        style={[
                          TYPOGRAPHY.bodySm,
                          { color: colors.onLightTile, opacity: 0.72 },
                        ]}
                      >
                        Weekly sessions
                      </Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              </View>

              <View style={[styles.bentoRow, { gap: cardGap }]}>
                {/* Tile 3: Dark Gradient Tile — Last Volume */}
                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => router.push('/(tabs)/progress')}
                  style={{ flex: 1 }}
                >
                  <GlassCard style={[styles.bentoTile, { padding: cardPadding }]}>
                    <View style={styles.bentoTop}>
                      <View
                        style={[
                          styles.bentoIconCircle,
                          { backgroundColor: colors.glassNeutral },
                        ]}
                      >
                        <Dumbbell size={16} color={colors.text} />
                      </View>
                      <View style={[styles.trendPill, { backgroundColor: colors.accent }]}>
                        <Text
                          style={[
                            TYPOGRAPHY.labelSm,
                            TYPOGRAPHY.tabular,
                            { color: colors.onAccent },
                          ]}
                        >
                          {lastSession ? `${lastSession.setsCompleted} sets` : 'Ready'}
                        </Text>
                      </View>
                    </View>
                    <View style={{ gap: SPACING.xs }}>
                      <NumberOdometer
                        value={lastSession ? Math.round(lastSession.totalVolumeKg) : 0}
                        style={TYPOGRAPHY.headlineLg}
                        color={colors.text}
                      />
                      <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                        Last volume ({settings.unit})
                      </Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>

                {/* Tile 4: Dark Gradient Tile — XP */}
                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => router.push('/awards')}
                  style={{ flex: 1 }}
                >
                  <GlassCard style={[styles.bentoTile, { padding: cardPadding }]}>
                    <View style={styles.bentoTop}>
                      <View
                        style={[
                          styles.bentoIconCircle,
                          { backgroundColor: colors.glassNeutral },
                        ]}
                      >
                        <Zap size={16} color={colors.accent} />
                      </View>
                      <View
                        style={[
                          styles.trendPill,
                          { backgroundColor: colors.glassNeutral },
                        ]}
                      >
                        <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>
                          {activePlace?.name || 'Gym'}
                        </Text>
                      </View>
                    </View>
                    <View style={{ gap: SPACING.xs }}>
                      <NumberOdometer
                        value={settings.xp}
                        style={TYPOGRAPHY.headlineLg}
                        color={colors.text}
                      />
                      <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                        Season XP
                      </Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              </View>
            </View>
          </Rise>

          {/* Crew Status Strip */}
          {isVisible('elo_pill') && appearance.showXpStrip !== false && (
            <Rise index={4}>
              <CrewStatusStrip rightLabel="Alex pushed you" />
            </Rise>
          )}

          {/* Crew Weekly Rings & Actions */}
          {isVisible('crew_strip') && (
            <Rise index={5}>
              <GlassCard style={{ padding: cardPadding, gap: SPACING.md }}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowGap8}>
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Your Crew</Text>
                    <Text
                      style={[
                        TYPOGRAPHY.labelMd,
                        TYPOGRAPHY.tabular,
                        { color: colors.accent },
                      ]}
                    >
                      {doneDays}/{settings.weeklyGoal}
                    </Text>
                  </View>
                  <GlassPill label="Select All" onPress={handleSelectAllCrew} />
                </View>

                <View style={styles.crewGrid}>
                  {crew.map((member, idx) => {
                    const avatarSrc =
                      CREW_IMAGES[member.avatarKey as keyof typeof CREW_IMAGES] ||
                      CREW_IMAGES.alex;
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
                            color={colors.accent}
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
                            { color: member.cheered ? colors.accent : colors.muted },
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
                        backgroundColor: colors.glassNeutral,
                        opacity: canCrewPush ? 1 : 0.5,
                      },
                    ]}
                  >
                    <Flame size={14} color={colors.muted} />
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Push (1/d)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleCrewAction('gym')}
                    activeOpacity={0.85}
                    style={[
                      styles.crewActionBtn,
                      {
                        backgroundColor: colors.glassNeutral,
                        opacity: isAtGym ? 1 : 0.5,
                      },
                    ]}
                  >
                    <Dumbbell size={14} color={colors.muted} />
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Come to Gym</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleCrewAction('note')}
                    activeOpacity={0.85}
                    style={[styles.crewActionBtn, { backgroundColor: colors.glassNeutral }]}
                  >
                    <MessageSquare size={14} color={colors.muted} />
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>Note</Text>
                  </TouchableOpacity>
                </View>

                {gateHint && (
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, textAlign: 'center' }]}>
                    {gateHint}
                  </Text>
                )}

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
                              backgroundColor: done ? colors.accent : colors.glassNeutral,
                            },
                          ]}
                        >
                          {done ? (
                            <CheckmarkDraw
                              checked={done}
                              size={14}
                              color={colors.onAccent}
                              strokeWidth={3}
                            />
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

          {/* Crew Jams Mini-Player */}
          {isVisible('music_strip') && (
            <Rise index={6}>
              <GlassCard
                style={{
                  minHeight: 56,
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
                  accessibilityLabel={jamPlaying ? 'Pause jam' : 'Play jam'}
                  style={[styles.playCircle, { backgroundColor: colors.glassNeutral }]}
                >
                  {jamPlaying ? (
                    <Pause size={15} color={colors.text} />
                  ) : (
                    <Play size={15} color={colors.text} />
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
                  <TouchableOpacity
                    onPress={nextJam}
                    accessibilityLabel="Next track"
                    style={styles.nextBtn}
                  >
                    <SkipForward size={15} color={colors.muted} />
                  </TouchableOpacity>
                  <GlassPill
                    label={shareJam ? 'Shared' : 'Share'}
                    active={shareJam}
                    onPress={() => setShareJam((v) => !v)}
                  />
                </View>
              </GlassCard>
            </Rise>
          )}

          {/* Recent Sessions */}
          <Rise index={7}>
            <GlassCard style={{ padding: cardPadding, gap: SPACING.md }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Recent Sessions</Text>
              {recentSessions.length === 0 ? (
                <Text style={[TYPOGRAPHY.bodyMd, { color: colors.muted }]}>
                  No sessions logged yet. Start your first workout above.
                </Text>
              ) : (
                recentSessions.slice(0, 3).map((sess, i) => (
                  <View
                    key={sess.id}
                    style={[
                      styles.recentRow,
                      i > 0 && {
                        borderTopWidth: 0.5,
                        borderTopColor: colors.softEdge,
                        paddingTop: SPACING.md,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>{sess.title}</Text>
                      <Text
                        style={[
                          TYPOGRAPHY.bodySm,
                          TYPOGRAPHY.tabular,
                          { color: colors.muted },
                        ]}
                      >
                        {new Date(sess.dateIso).toLocaleDateString()} · {sess.setsCompleted} sets
                      </Text>
                    </View>
                    <Text
                      style={[
                        TYPOGRAPHY.monoSm,
                        TYPOGRAPHY.tabular,
                        { color: colors.muted },
                      ]}
                    >
                      {Math.round(sess.totalVolumeKg).toLocaleString()} {settings.unit}
                    </Text>
                  </View>
                ))
              )}
            </GlassCard>
          </Rise>
        </Animated.ScrollView>

        {/* Send Note Glass Sheet Modal */}
        <Modal visible={noteModalOpen} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <GlassSurface style={styles.modalSheet}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]}>
                  Send Crew Note
                </Text>
                <TouchableOpacity
                  onPress={() => setNoteModalOpen(false)}
                  style={styles.modalCloseBtn}
                >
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
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  circleGlassBtn: {
    width: 46,
    height: 46,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    borderWidth: 1,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  placeGlassPill: {
    borderRadius: RADII.pill,
  },
  placePillInner: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  heroShadow: {
    borderRadius: RADII.hero,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  heroCard: {
    borderRadius: RADII.hero,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  heroLabelGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  heroBadgePill: {
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  heroArrowBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMiddleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  sparklineRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 44,
  },
  sparkBar: {
    width: 5,
    borderRadius: 3,
  },
  readinessRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  readinessChip: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  heroStartBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  heroGrindBtn: {
    minHeight: 48,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  bentoRow: {
    flexDirection: 'row',
  },
  bentoTile: {
    minHeight: 116,
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  bentoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  bentoIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendPill: {
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowGap8: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  crewGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  crewMember: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  crewAvatar: {
    width: 46,
    height: 46,
    borderRadius: RADII.pill,
  },
  crewActionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  crewActionBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    borderTopWidth: 0.5,
  },
  dayCol: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 6, 0.78)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalSheet: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  modalCloseBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
