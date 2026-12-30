import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, SlideInRight, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import {
  ArrowLeftRight,
  Flame,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Zap,
  Calculator,
  Play,
  Pause,
  SkipForward,
  Eye,
  EyeOff,
  Trophy,
} from 'lucide-react-native';
import { StreakFirePulse } from '../src/components/GamificationEffects';
import { COLORS, RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { CrewStatusStrip } from '../src/components/CrewStatusStrip';
import { ExerciseArt } from '../src/components/ExerciseArt';
import { preloadExerciseArt } from '../src/components/ExerciseArt.data';
import { RestGlow } from '../src/components/RestGlow';
import { CheckmarkDraw, TextDecode } from '../src/components/motion';
import { exerciseRepo } from '../src/db/repos';
import { useAppStore } from '../src/store/useAppStore';
import { SetKind, WorkoutSessionRow } from '../src/types/models';
import { CREW_JAMS_PLAYLIST } from '../src/services/music';

const SET_KINDS: SetKind[] = ['normal', 'warmup', 'drop', 'failure', 'restPause', 'cluster'];
const KIND_SHORT: Record<SetKind, string> = {
  normal: 'N',
  warmup: 'W',
  drop: 'D',
  failure: 'F',
  restPause: 'RP',
  cluster: 'CL',
};

function computePlatesPerSide(totalKg: number, barKg = 20): number[] {
  let rem = Math.max(0, (totalKg - barKg) / 2);
  const std = [25, 20, 15, 10, 5, 2.5, 1.25];
  const out: number[] = [];
  for (const p of std) {
    while (rem >= p - 0.01) {
      out.push(p);
      rem -= p;
    }
  }
  return out;
}

export default function LiveSessionScreen() {
  useKeepAwake();
  const router = useRouter();
  const { grind } = useLocalSearchParams<{ grind?: string }>();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const {
    liveSession,
    settings,
    appearance,
    activePlace,
    jamIdx,
    jamPlaying,
    toggleJamPlay,
    nextJam,
    triggerYoke,
    setInGrindZone,
    enqueueCelebration,
    updateLiveSet,
    addLiveSet,
    swapLiveExercise,
    setLiveIndex,
    finishLiveSession,
    discardLiveSession,
  } = useAppStore();
  const colors = useThemeColors();

  const [grindZone, setGrindZone] = useState(grind === '1');
  const [setBurstIdx, setSetBurstIdx] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setInGrindZone(grindZone);
    return () => setInGrindZone(false);
  }, [grindZone]);

  useEffect(() => {
    if (!liveSession) return;
    const upcoming = liveSession.exercises
      .slice(liveSession.currentIndex, liveSession.currentIndex + 3)
      .map((e) => e.exercise.art)
      .filter(Boolean);
    preloadExerciseArt(upcoming);
  }, [liveSession?.currentIndex, liveSession?.exercises]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSec, setRestSec] = useState(settings.restDefaultSec || 75);
  const [restRunning, setRestRunning] = useState(false);
  const [glowTick, setGlowTick] = useState(0);
  const [flashOn, setFlashOn] = useState(settings.screenFlash);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [platesOpen, setPlatesOpen] = useState(false);
  const [recap, setRecap] = useState<WorkoutSessionRow | null>(null);

  useEffect(() => {
    if (!liveSession) return;
    const t = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - liveSession.startedAt) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [liveSession?.startedAt]);

  useEffect(() => {
    if (!restRunning || !liveSession) return;
    if (restSec <= 0) {
      setRestRunning(false);
      if (flashOn) setGlowTick((c) => c + 1);
      return;
    }
    const t = setInterval(() => setRestSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [restRunning, restSec, liveSession, flashOn]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (recap) {
    const prevStreak = Math.max(1, settings.streakDays - 1);
    return (
      <GlassCanvas>
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: pagePadding }}>
          <GlassCard variant="elevated" style={{ padding: 24, gap: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.lime }]}>
                DAY COMPLETE
              </Text>
              <Animated.View entering={reducedMotion ? undefined : SlideInRight.delay(220).springify()}>
                <GlassPill label="#3 → #2 Crew" active tone="orchid" />
              </Animated.View>
            </View>
            <Text style={[TYPOGRAPHY.headlineLg, { color: colors.text }]}>
              {recap.title}
            </Text>

            <View style={[styles.recapGrid, { borderColor: colors.softEdge, borderWidth: 1, borderRadius: RADII.lg, padding: 12 }]}>
              <View style={styles.recapStat}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <StreakFirePulse>
                    <Flame size={18} color={colors.orchid} />
                  </StreakFirePulse>
                  <Text style={[TYPOGRAPHY.monoLg, { color: colors.orchid }]}>
                    {prevStreak}d → {settings.streakDays}d
                  </Text>
                </View>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>Fire Streak</Text>
              </View>
              <View style={styles.recapStat}>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.lavender }]}>
                  {recap.totalVolumeKg.toLocaleString()} {settings.unit}
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  {recap.setsCompleted} Sets
                </Text>
              </View>
              <View style={styles.recapStat}>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.lime }]}>
                  +60 XP
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>Session XP</Text>
              </View>
            </View>

            {/* Line-by-line XP breakdown */}
            <View style={{ gap: 6, paddingHorizontal: 4 }}>
              <Animated.Text
                entering={reducedMotion ? undefined : FadeInDown.delay(120).duration(260)}
                style={[TYPOGRAPHY.bodySm, { color: colors.text }]}
              >
                • Session Logged: <Text style={{ color: colors.lime }}>+60 XP</Text>
              </Animated.Text>
              <Animated.Text
                entering={reducedMotion ? undefined : FadeInDown.delay(300).duration(260)}
                style={[TYPOGRAPHY.bodySm, { color: colors.text }]}
              >
                • Fire Streak Extended: <Text style={{ color: colors.orchid }}>{prevStreak}d → {settings.streakDays}d</Text>
              </Animated.Text>
              <Animated.Text
                entering={reducedMotion ? undefined : FadeInDown.delay(480).duration(260)}
                style={[TYPOGRAPHY.bodySm, { color: colors.text }]}
              >
                • Crew Rank Climb: <Text style={{ color: colors.lavender }}>#3 → #2 Crew</Text>
              </Animated.Text>
            </View>

            <GlassButton
              label="Push Crew · Share Streak"
              variant="secondary"
              onPress={() => {
                triggerYoke('Shared Day Complete streak with Crew!', 25);
                router.replace('/(tabs)');
              }}
            />
            <GlassButton label="Done → Today" onPress={() => router.replace('/(tabs)')} />
          </GlassCard>
        </SafeAreaView>
      </GlassCanvas>
    );
  }

  if (!liveSession) {
    return (
      <GlassCanvas>
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: pagePadding, gap: 12 }}>
          <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite, textAlign: 'center' }]}>
            No active session
          </Text>
          <GlassButton label="Back to Today" onPress={() => router.back()} />
        </SafeAreaView>
      </GlassCanvas>
    );
  }

  const exIdx = liveSession.currentIndex;
  const current = liveSession.exercises[exIdx] || liveSession.exercises[0];
  const barKg = activePlace?.barWeight ?? 20;
  const topSetKg = current.sets[0]?.weightKg ?? 20;
  const plates = computePlatesPerSide(topSetKg, barKg);

  const handleSwap = async () => {
    const candidates = await exerciseRepo.search(
      '',
      current.exercise.primary,
      activePlace?.equipment || []
    );
    const used = new Set(liveSession.exercises.map((e) => e.exercise.id));
    const alt = candidates.find((c) => !used.has(c.id));
    if (alt) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      swapLiveExercise(exIdx, alt);
    }
  };

  const handleFinish = async () => {
    const saved = await finishLiveSession(elapsedSec);
    if (saved) setRecap(saved);
    else router.back();
  };

  const handleDoneTap = (setIdx: number) => {
    const st = current.sets[setIdx];
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (st.isUnilateral) {
      if (!st.half && !st.done) {
        updateLiveSet(exIdx, setIdx, { half: true });
        return;
      }
      if (st.half && !st.done) {
        updateLiveSet(exIdx, setIdx, { half: false, done: true });
        setRestSec(current.restSec);
        setRestRunning(true);
        return;
      }
      updateLiveSet(exIdx, setIdx, { half: false, done: false });
      return;
    }

    const nextDone = !st.done;
    updateLiveSet(exIdx, setIdx, { done: nextDone });
    if (nextDone) {
      setRestSec(current.restSec);
      setRestRunning(true);
      setSetBurstIdx(setIdx);
      setTimeout(() => setSetBurstIdx(null), 600);
      if (!grindZone) {
        enqueueCelebration({ kind: 'xp', title: 'Set Logged', xp: 5 });
      }
    }
  };

  const totalTicks = 12;
  const activeTicks = Math.round((restSec / 90) * totalTicks);
  const currentJam = CREW_JAMS_PLAYLIST[jamIdx % CREW_JAMS_PLAYLIST.length];

  if (grindZone) {
    const activeSetIdx = Math.max(
      0,
      current.sets.findIndex((s) => !s.done)
    );
    const activeSet = current.sets[activeSetIdx] || current.sets[0];
    const restRatio = Math.min(1, Math.max(0, restSec / 90));
    const isLastExercise = exIdx >= liveSession.exercises.length - 1;
    const allSetsDone = current.sets.every((s) => s.done);

    return (
      <View style={{ flex: 1, backgroundColor: '#000000' }}>
        <SafeAreaView style={{ flex: 1, justifyContent: 'space-between', paddingHorizontal: pagePadding, paddingVertical: 14 }}>
          {/* Minimal Grind Zone Top Bar (No early Finish or social chrome) */}
          <View style={styles.topBar}>
            <GlassPill
              label={formatClock(elapsedSec)}
              textStyle={TYPOGRAPHY.monoSm}
            />
            <View style={{ alignItems: 'center', gap: 2 }}>
              <TextDecode
                text="GRIND ZONE"
                triggerKey={grindZone ? 1 : 0}
                style={TYPOGRAPHY.labelSm}
                color={colors.accent}
              />
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                EXERCISE {exIdx + 1} / {liveSession.exercises.length}
              </Text>
            </View>
            <GlassPill
              label="Exit"
              icon={<Eye size={13} color={colors.muted} />}
              onPress={() => setGrindZone(false)}
            />
          </View>

          {/* Center Exercise + Muted Art + Input Only */}
          <View style={{ gap: 16 }}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.headlineLg, { color: colors.text, flex: 1 }]}>
                {current.exercise.name}
              </Text>
              <GlassPill
                label="Swap"
                icon={<ArrowLeftRight size={13} color={colors.accent} />}
                onPress={handleSwap}
              />
            </View>

            {appearance.grindShowAnimation && (
              <ExerciseArt
                slug={current.exercise.art}
                height={180}
                live
                muted
              />
            )}

            {/* 1px Hairline Rest Timer Bar */}
            {appearance.grindShowTimerBar && (
              <TouchableOpacity
                onPress={() => setRestRunning((r) => !r)}
                activeOpacity={0.8}
                style={{ gap: 6 }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>REST</Text>
                  <Text style={[TYPOGRAPHY.monoSm, { color: colors.accent }]}>
                    {formatClock(restSec)}
                  </Text>
                </View>
                <View style={{ height: 1, width: '100%', backgroundColor: 'rgba(247,249,251,0.12)' }}>
                  <View
                    style={{
                      height: 1,
                      width: `${Math.round(restRatio * 100)}%`,
                      backgroundColor: colors.accent,
                    }}
                  />
                </View>
              </TouchableOpacity>
            )}

            {/* Active Set Input Row */}
            {activeSet && (
              <GlassCard style={{ padding: 14, gap: 10 }}>
                <View style={styles.setRow}>
                  <Text style={[TYPOGRAPHY.monoMd, { color: colors.accent, width: 32 }]}>
                    S{activeSet.setNum}
                  </Text>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, activeSetIdx, {
                          weightKg: Math.max(0, activeSet.weightKg - 2.5),
                        })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>-</Text>
                    </TouchableOpacity>
                    <Text style={[TYPOGRAPHY.monoMd, { color: colors.text, minWidth: 44, textAlign: 'center' }]}>
                      {activeSet.weightKg}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, activeSetIdx, { weightKg: activeSet.weightKg + 2.5 })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.stepper}>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, activeSetIdx, { reps: Math.max(1, activeSet.reps - 1) })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>-</Text>
                    </TouchableOpacity>
                    <Text style={[TYPOGRAPHY.monoMd, { color: colors.text, minWidth: 28, textAlign: 'center' }]}>
                      {activeSet.reps}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, activeSetIdx, { reps: activeSet.reps + 1 })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDoneTap(activeSetIdx)}
                    style={[
                      styles.doneBtn,
                      activeSet.done && { backgroundColor: colors.accent, borderColor: colors.accent },
                    ]}
                  >
                    <Check size={16} color={activeSet.done ? colors.onAccent : colors.text} />
                  </TouchableOpacity>
                </View>

                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, textAlign: 'center' }]}>
                  {allSetsDone
                    ? 'All sets completed — ready to advance'
                    : `${current.sets.filter((s) => s.done).length} / ${current.sets.length} sets logged`}
                </Text>
              </GlassCard>
            )}

            {/* Sequential Completion CTA: Next Exercise -> Share only after final exercise */}
            <GlassButton
              label={
                isLastExercise
                  ? 'Complete Workout → Share'
                  : `Complete Exercise → Next (${exIdx + 2}/${liveSession.exercises.length})`
              }
              onPress={() => {
                if (!isLastExercise) {
                  setLiveIndex(exIdx + 1);
                  setRestRunning(false);
                } else {
                  handleFinish();
                }
              }}
            />
          </View>

          {/* 1-Line Crew Jams Music Pill */}
          {appearance.grindShowMusicPill ? (
            <GlassCard
              style={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, flex: 1 }]} numberOfLines={1}>
                {currentJam.title} · {currentJam.artist}
              </Text>
              <TouchableOpacity onPress={toggleJamPlay}>
                {jamPlaying ? (
                  <Pause size={15} color={colors.text} />
                ) : (
                  <Play size={15} color={colors.text} />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={nextJam}>
                <SkipForward size={15} color={colors.text} />
              </TouchableOpacity>
            </GlassCard>
          ) : (
            <View />
          )}
        </SafeAreaView>
      </View>
    );
  }

  return (
    <GlassCanvas>
      <RestGlow triggerCount={glowTick} />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 10,
            paddingBottom: 40,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <GlassPill
                label={formatClock(elapsedSec)}
                icon={<View style={[styles.liveDot, { backgroundColor: colors.accent }]} />}
                textStyle={TYPOGRAPHY.monoSm}
              />
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                {activePlace?.name || 'Local Gym'}
              </Text>
            </View>
            <GlassPill
              label="PR Day"
              icon={<Trophy size={13} color={colors.accent} />}
              onPress={() => router.push('/pr-day')}
            />
          </View>

          <CrewStatusStrip rightLabel="Maya pushed you" />

          {/* 1-Line Crew Jams Strip */}
          <GlassCard
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, flex: 1 }]} numberOfLines={1}>
              Crew Jams: {currentJam.title} · {currentJam.artist}
            </Text>
            <TouchableOpacity onPress={toggleJamPlay}>
              {jamPlaying ? (
                <Pause size={15} color={colors.text} />
              ) : (
                <Play size={15} color={colors.text} />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={nextJam}>
              <SkipForward size={15} color={colors.text} />
            </TouchableOpacity>
          </GlassCard>

          {/* Exercise Card */}
          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>
                  EXERCISE {exIdx + 1} OF {liveSession.exercises.length} ·{' '}
                  {current.exercise.primary.toUpperCase()}
                </Text>
                <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>
                  {current.exercise.name}
                </Text>
              </View>
              <GlassPill
                label="Swap"
                icon={<ArrowLeftRight size={13} color={COLORS.champagneGold} />}
                onPress={handleSwap}
              />
            </View>

            <ExerciseArt slug={current.exercise.art} height={185} live />

            {/* Action Pills: Plates Calculator & Form Cues */}
            <View style={styles.rowGap8}>
              <GlassPill
                label="Plates / Side"
                active={platesOpen}
                icon={
                  <Calculator
                    size={13}
                    color={platesOpen ? COLORS.abyssalTeal : COLORS.champagneGold}
                  />
                }
                onPress={() => setPlatesOpen((v) => !v)}
              />
              <GlassPill
                label={stepsOpen ? 'Hide Steps' : 'Form Steps'}
                icon={
                  stepsOpen ? (
                    <ChevronUp size={14} color={COLORS.softWhite} />
                  ) : (
                    <ChevronDown size={14} color={COLORS.softWhite} />
                  )
                }
                onPress={() => setStepsOpen((v) => !v)}
              />
            </View>

            {platesOpen && (
              <GlassCard variant="neutral" style={{ padding: 12, gap: 4 }}>
                <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.champagneGold }]}>
                  PLATES PER SIDE ({barKg} {settings.unit} BAR · TARGET {topSetKg} {settings.unit})
                </Text>
                <Text style={[TYPOGRAPHY.monoSm, { color: COLORS.softWhite }]}>
                  {plates.length > 0 ? plates.map((p) => `${p}${settings.unit}`).join(' + ') : 'Empty bar / No plates needed'}
                </Text>
              </GlassCard>
            )}

            {stepsOpen && (
              <GlassCard variant="neutral" style={{ padding: 12, gap: 6 }}>
                {current.exercise.steps.map((step, i) => (
                  <Text key={i} style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                    {i + 1}. {step}
                  </Text>
                ))}
              </GlassCard>
            )}
          </GlassCard>

          {/* Rest Timer */}
          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <View style={styles.rowBetween}>
              <GlassPill
                label="-15s"
                textStyle={TYPOGRAPHY.monoSm}
                onPress={() => setRestSec((s) => Math.max(0, s - 15))}
              />
              <TouchableOpacity onPress={() => setRestRunning((r) => !r)}>
                <Text style={[TYPOGRAPHY.monoLg, { color: COLORS.champagneGold }]}>
                  {formatClock(restSec)} Rest
                </Text>
              </TouchableOpacity>
              <GlassPill
                label="+15s"
                textStyle={TYPOGRAPHY.monoSm}
                onPress={() => setRestSec((s) => Math.min(240, s + 15))}
              />
            </View>

            <View style={styles.ticksRow}>
              {Array.from({ length: totalTicks }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.tick,
                    {
                      backgroundColor:
                        i < activeTicks ? COLORS.champagneGold : COLORS.glassBlankNeutral,
                    },
                  ]}
                />
              ))}
            </View>

            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {[60, 90, 120].map((sec) => (
                  <GlassPill
                    key={sec}
                    label={sec === 120 ? '2m' : `${sec}s`}
                    active={restSec === sec}
                    onPress={() => setRestSec(sec)}
                  />
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <GlassPill
                  label={restRunning ? 'Pause' : 'Start'}
                  active
                  onPress={() => setRestRunning((r) => !r)}
                />
                <GlassPill
                  label="Skip"
                  onPress={() => {
                    setRestRunning(false);
                    setRestSec(current.restSec);
                  }}
                />
              </View>
            </View>

            <TouchableOpacity onPress={() => setFlashOn((v) => !v)} style={styles.flashRow}>
              <Zap size={13} color={COLORS.champagneGold} />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Screen Flash {flashOn ? 'On' : 'Off'} for loud gyms
              </Text>
            </TouchableOpacity>
          </GlassCard>

          {/* Set Logger */}
          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Sets</Text>
              <GlassPill
                label={current.sets[0]?.isUnilateral ? 'L/R Unilateral: ON' : 'L/R Unilateral'}
                active={Boolean(current.sets[0]?.isUnilateral)}
                onPress={() => {
                  const next = !current.sets[0]?.isUnilateral;
                  current.sets.forEach((_, i) =>
                    updateLiveSet(exIdx, i, {
                      isUnilateral: next,
                      leftReps: next ? current.sets[i].reps : null,
                      rightReps: next ? current.sets[i].reps : null,
                      half: false,
                    })
                  );
                }}
              />
            </View>

            {current.sets.map((st, idx) => (
              <View key={st.setNum} style={styles.setBlock}>
                <View style={styles.setRow}>
                  <Text
                    style={[
                      TYPOGRAPHY.monoMd,
                      { width: 22, color: st.done ? COLORS.champagneGold : COLORS.softWhite },
                    ]}
                  >
                    {st.setNum}
                  </Text>

                  <TouchableOpacity
                    onPress={() => {
                      const nextKind =
                        SET_KINDS[(SET_KINDS.indexOf(st.kind) + 1) % SET_KINDS.length];
                      updateLiveSet(exIdx, idx, { kind: nextKind });
                    }}
                    style={styles.kindBtn}
                  >
                    <Text style={[TYPOGRAPHY.monoSm, { color: COLORS.champagneGold }]}>
                      {KIND_SHORT[st.kind]}
                    </Text>
                  </TouchableOpacity>

                  {/* Weight Stepper */}
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, idx, { weightKg: Math.max(0, st.weightKg - 2.5) })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>-</Text>
                    </TouchableOpacity>
                    <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.softWhite, minWidth: 36, textAlign: 'center' }]}>
                      {st.weightKg}
                    </Text>
                    <TouchableOpacity
                      onPress={() => updateLiveSet(exIdx, idx, { weightKg: st.weightKg + 2.5 })}
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>+</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Reps Stepper */}
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, idx, {
                          reps: Math.max(1, st.reps - 1),
                          leftReps: st.isUnilateral ? Math.max(1, (st.leftReps ?? st.reps) - 1) : null,
                          rightReps: st.isUnilateral ? Math.max(1, (st.rightReps ?? st.reps) - 1) : null,
                        })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>-</Text>
                    </TouchableOpacity>
                    <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.softWhite, minWidth: 26, textAlign: 'center' }]}>
                      {st.isUnilateral ? `${st.leftReps ?? st.reps}/${st.rightReps ?? st.reps}` : st.reps}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        updateLiveSet(exIdx, idx, {
                          reps: st.reps + 1,
                          leftReps: st.isUnilateral ? (st.leftReps ?? st.reps) + 1 : null,
                          rightReps: st.isUnilateral ? (st.rightReps ?? st.reps) + 1 : null,
                        })
                      }
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepSym}>+</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Done / Half Check + Set Burst */}
                  <Animated.View
                    entering={setBurstIdx === idx && !reducedMotion ? ZoomIn.duration(220) : undefined}
                  >
                    <TouchableOpacity
                      onPress={() => handleDoneTap(idx)}
                      style={[
                        styles.doneBtn,
                        st.done && { backgroundColor: colors.lime, borderColor: colors.lime },
                        setBurstIdx === idx && {
                          borderColor: colors.orchid,
                          borderWidth: 2.5,
                          transform: [{ scale: 1.12 }],
                        },
                        st.half && !st.done && styles.doneBtnHalf,
                      ]}
                    >
                      {st.half && !st.done ? (
                        <Text style={[TYPOGRAPHY.monoSm, { color: colors.lime }]}>L</Text>
                      ) : st.done ? (
                        <CheckmarkDraw
                          checked={st.done}
                          size={16}
                          color={colors.deepPurple}
                          strokeWidth={3}
                        />
                      ) : (
                        <Check
                          size={16}
                          color={colors.muted}
                          strokeWidth={3}
                        />
                      )}
                    </TouchableOpacity>
                  </Animated.View>
                </View>

                {/* RPE / RIR micro-row */}
                <View style={styles.rpeRow}>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                    RPE {st.rpe ?? 8} (RIR {10 - (st.rpe ?? 8)})
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      updateLiveSet(exIdx, idx, {
                        rpe: st.rpe ? (st.rpe >= 10 ? 6 : st.rpe + 0.5) : 8,
                      })
                    }
                  >
                    <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.champagneGold }]}>
                      Tap to adjust RPE
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <TouchableOpacity onPress={() => addLiveSet(exIdx)} style={styles.addSetBtn}>
              <Plus size={14} color={colors.accent} />
              <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent }]}>Add Set</Text>
            </TouchableOpacity>

            <GlassButton
              label={
                exIdx < liveSession.exercises.length - 1
                  ? 'Complete Exercise → Next'
                  : 'Complete Exercise → Finish'
              }
              onPress={() =>
                exIdx < liveSession.exercises.length - 1 ? setLiveIndex(exIdx + 1) : handleFinish()
              }
            />

            {/* Floating Session Dock */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                paddingTop: 8,
              }}
            >
              <GlassPill
                label="Discard"
                onPress={() => {
                  discardLiveSession();
                  router.back();
                }}
              />
              <GlassPill
                label="Grind Zone"
                icon={<Zap size={13} color={colors.accent} />}
                onPress={() => setGrindZone(true)}
              />
              <GlassPill label="Finish" active onPress={handleFinish} />
            </View>

            {liveSession.exercises.length > 1 && (
              <View style={styles.navFooter}>
                <TouchableOpacity
                  disabled={exIdx === 0}
                  onPress={() => setLiveIndex(Math.max(0, exIdx - 1))}
                >
                  <Text style={[TYPOGRAPHY.labelMd, { color: COLORS.mutedText, opacity: exIdx === 0 ? 0.35 : 1 }]}>
                    ← Prev
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    exIdx < liveSession.exercises.length - 1 ? setLiveIndex(exIdx + 1) : handleFinish()
                  }
                >
                  <Text style={[TYPOGRAPHY.labelMd, { color: COLORS.champagneGold }]}>
                    {exIdx < liveSession.exercises.length - 1 ? 'Next Exercise →' : 'Complete Session ✓'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.champagneGold },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ticksRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
  tick: { width: 3, height: 14, borderRadius: 2 },
  flashRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  setBlock: { gap: 4, paddingTop: 6, borderTopWidth: 1, borderTopColor: COLORS.neutralBorder },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  kindBtn: {
    width: 30,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.glassBlankNeutral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepSym: { color: COLORS.softWhite, fontSize: 14, fontWeight: '700' },
  doneBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnActive: { backgroundColor: COLORS.champagneGold, borderColor: COLORS.champagneGold },
  doneBtnHalf: { borderColor: COLORS.champagneGold, borderWidth: 2 },
  rpeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 26 },
  addSetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 6 },
  navFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutralBorder,
  },
  recapGrid: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  recapStat: { alignItems: 'center', gap: 4 },
});
