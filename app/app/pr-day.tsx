import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Lock, Trophy, Users, Video } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { CrewStatusStrip } from '../src/components/CrewStatusStrip';
import { NumberOdometer, TextDecode } from '../src/components/motion';
import { useAppStore } from '../src/store/useAppStore';

const LIFTS = [
  { id: 'Deadlift', name: 'Barbell Deadlift', prevBest: 150 },
  { id: 'Bench', name: 'Barbell Bench Press', prevBest: 80 },
  { id: 'Squat', name: 'Barbell Back Squat', prevBest: 120 },
  { id: 'OHP', name: 'Overhead Barbell Press', prevBest: 55 },
] as const;

export default function PrDayScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { settings, activePlace, awardXp, addPulsePost, triggerYoke } = useAppStore();

  const [liftId, setLiftId] = useState<(typeof LIFTS)[number]['id']>('Deadlift');
  const activeLift = LIFTS.find((l) => l.id === liftId) || LIFTS[0];
  const [targetKg, setTargetKg] = useState(155);
  const [reps, setReps] = useState(1);
  const [prAchieved, setPrAchieved] = useState(false);
  const [videoAttached, setVideoAttached] = useState(false);
  const [postedNotice, setPostedNotice] = useState<string | null>(null);

  const selectLift = (id: (typeof LIFTS)[number]['id']) => {
    setLiftId(id);
    const l = LIFTS.find((x) => x.id === id) || LIFTS[0];
    setTargetKg(l.prevBest + 5);
    setReps(1);
    setPrAchieved(false);
    setPostedNotice(null);
  };

  const handleMarkPr = async () => {
    if (!prAchieved) {
      setPrAchieved(true);
      await awardXp(100);
      await triggerYoke(`PR Achieved: ${activeLift.name}`, 100);
    }
  };

  const handlePost = async (audience: 'Crew' | 'Everyone') => {
    await addPulsePost({
      audience,
      kind: audience === 'Everyone' ? 'reel' : 'feed',
      tag: 'New PR',
      caption: `New PR on ${activeLift.name}: ${targetKg} ${settings.unit} × ${reps} (+${Math.max(1, targetKg - activeLift.prevBest)} ${settings.unit} over previous best).`,
      mediaKey: videoAttached ? 'pulse_reel' : 'pulse_bench',
    });
    setPostedNotice(
      audience === 'Crew'
        ? 'Shared to Crew Only!'
        : 'Posted to Public Viral Feed with verified lift video!'
    );
  };

  const delta = targetKg - activeLift.prevBest;

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 40,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.backBtn, { backgroundColor: colors.glassElevated }]}
            >
              <ArrowLeft size={18} color={colors.text} />
            </TouchableOpacity>
            <TextDecode text="PR Day" style={TYPOGRAPHY.headlineMd} color={colors.text} />
            <GlassPill label="1RM Attempt" />
          </View>

          <CrewStatusStrip rightLabel="+100 XP on PR" onRightPress={handleMarkPr} />

          {/* 1. Select Lift & Target */}
          <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                1. SELECT LIFT & TARGET
              </Text>
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                Prev Best: {activeLift.prevBest} {settings.unit}
              </Text>
            </View>

            <View style={styles.chipRow}>
              {LIFTS.map((l) => (
                <GlassPill
                  key={l.id}
                  label={l.id}
                  active={liftId === l.id}
                  onPress={() => selectLift(l.id)}
                />
              ))}
            </View>

            <View
              style={[
                styles.dialBox,
                { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
              ]}
            >
              <View style={{ flex: 1 }}>
                {prAchieved ? (
                  <TextDecode
                    text="PR UNLOCKED"
                    triggerKey={prAchieved ? 1 : 0}
                    style={TYPOGRAPHY.labelSm}
                    color={colors.accent}
                  />
                ) : (
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    {activeLift.name}
                  </Text>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                  <NumberOdometer
                    value={targetKg}
                    style={TYPOGRAPHY.displayLgMobile}
                    color={colors.text}
                  />
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.muted }]}>
                    {settings.unit} × {reps}
                  </Text>
                </View>
              </View>

              <View style={{ gap: 8 }}>
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    onPress={() => setTargetKg((w) => Math.max(20, w - 2.5))}
                    style={[styles.stepBtn, { backgroundColor: colors.glassElevated }]}
                  >
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>-</Text>
                  </TouchableOpacity>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted, width: 28, textAlign: 'center' }]}>
                    {settings.unit.toUpperCase()}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setTargetKg((w) => w + 2.5)}
                    style={[styles.stepBtn, { backgroundColor: colors.glassElevated }]}
                  >
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>+</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    onPress={() => setReps((r) => Math.max(1, r - 1))}
                    style={[styles.stepBtn, { backgroundColor: colors.glassElevated }]}
                  >
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>-</Text>
                  </TouchableOpacity>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted, width: 28, textAlign: 'center' }]}>
                    REP
                  </Text>
                  <TouchableOpacity
                    onPress={() => setReps((r) => r + 1)}
                    style={[styles.stepBtn, { backgroundColor: colors.glassElevated }]}
                  >
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <GlassButton
              label={prAchieved ? 'PR Achieved (+100 XP)' : 'Mark PR Achieved'}
              icon={<Trophy size={16} color={colors.onAccent} />}
              onPress={handleMarkPr}
            />
          </GlassCard>

          {/* 2. Share PR Card */}
          <GlassCard style={{ padding: cardPadding, gap: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>2. SHARE PR CARD</Text>
              <GlassPill label="Preview" />
            </View>

            <View
              style={[
                styles.prCardPreview,
                { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                  NEW PERSONAL RECORD
                </Text>
                <Text style={[TYPOGRAPHY.monoSm, { color: colors.muted }]}>
                  {new Date().toLocaleDateString()}
                </Text>
              </View>
              <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>{activeLift.name}</Text>
              <Text style={[TYPOGRAPHY.displayLgMobile, TYPOGRAPHY.tabular, { color: colors.text }]}>
                {targetKg} {settings.unit} × {reps}
              </Text>
              <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent }]}>
                {delta >= 0 ? `+${delta}` : delta} {settings.unit} over previous best
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, marginTop: 4 }]}>
                {settings.userHandle} · {activePlace?.name || 'Local Gym'}
              </Text>
            </View>

            {/* Video proof attach */}
            <View
              style={[
                styles.uploadRow,
                { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
              ]}
            >
              <View style={styles.rowGap10}>
                <Video size={18} color={videoAttached ? colors.accent : colors.muted} />
                <View>
                  <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                    {videoAttached ? 'Lift Video Attached' : 'Attach Lift Video'}
                  </Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    Required for Public Viral Feed
                  </Text>
                </View>
              </View>
              <GlassPill
                label={videoAttached ? 'Attached' : 'Upload'}
                active={videoAttached}
                onPress={() => setVideoAttached((v) => !v)}
              />
            </View>

            <GlassButton
              label="Post to Crew Only"
              variant="secondary"
              icon={<Users size={15} color={colors.text} />}
              onPress={() => handlePost('Crew')}
            />

            <GlassButton
              label="Post to Public Viral Feed"
              variant={videoAttached ? 'primary' : 'secondary'}
              disabled={!videoAttached}
              icon={<Lock size={15} color={videoAttached ? colors.onAccent : colors.muted} />}
              onPress={() => handlePost('Everyone')}
            />

            {postedNotice ? (
              <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent, textAlign: 'center' }]}>
                {postedNotice}
              </Text>
            ) : (
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, textAlign: 'center' }]}>
                Attach a lift video above to unlock Public Viral Feed so lifts stay verified.
              </Text>
            )}
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dialBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: RADII.lg,
    gap: 12,
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prCardPreview: {
    padding: 16,
    borderRadius: RADII.lg,
    borderWidth: 0.5,
    gap: 6,
  },
  uploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADII.md,
  },
});
