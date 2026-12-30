import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2, Plus, Target, Trophy, User, Zap } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { AnimatedTag, NumberOdometer, TextDecode } from '../src/components/motion';
import { useAppStore } from '../src/store/useAppStore';
import { getEloSubdivision, getEloTier } from '../src/utils/elo';
import { progressRepo } from '../src/db/repos';

const EXP_TAGS = ['Beginner', 'Locked In', 'Gym OG'] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const {
    settings,
    targets,
    pulsePosts,
    pulseComments,
    updateSetting,
    addTarget,
    toggleTargetAchieved,
  } = useAppStore();

  const [activityTab, setActivityTab] = useState<'posts' | 'comments' | 'saved'>('posts');
  const [newTitle, setNewTitle] = useState('');
  const [newTargetVal, setNewTargetVal] = useState('');
  const [newUnit, setNewUnit] = useState('kg');
  const [showAddTarget, setShowAddTarget] = useState(false);
  const [benchPr, setBenchPr] = useState<number>(83);

  useEffect(() => {
    progressRepo.getPrCurve('Bench').then((pts) => {
      if (pts.length > 0) {
        const best = Math.max(...pts.map((p) => p.oneRm));
        if (best > 0) setBenchPr(Math.round(best));
      }
    });
  }, []);

  const tier = getEloTier(settings.elo);
  const subdiv = getEloSubdivision(settings.elo);

  const inProgressTargets = targets.filter((t) => !t.achieved);
  const achievedTargets = targets.filter((t) => t.achieved);

  const myPosts = pulsePosts.filter(
    (p) => p.isMine || p.authorAlias === settings.userAlias
  );
  const savedPosts = pulsePosts.filter((p) => p.isSaved);

  const handleAddTarget = async () => {
    if (!newTitle.trim()) return;
    const val = Number(newTargetVal) || 10;
    await addTarget(newTitle.trim(), 0, val, newUnit || 'kg');
    setNewTitle('');
    setNewTargetVal('');
    setShowAddTarget(false);
  };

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
            <TextDecode text="Account" style={TYPOGRAPHY.headlineMd} color={colors.text} />
            <View style={{ width: 40 }} />
          </View>

          {/* Identity & ELO Rank */}
          <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 14 }}>
            <View style={styles.rowGap12}>
              <View style={[styles.avatarBox, { backgroundColor: colors.accent }]}>
                <User size={26} color={colors.onAccent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]}>
                  {settings.userAlias}
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  {settings.userHandle} · Local Gym
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <NumberOdometer
                  value={settings.elo}
                  style={TYPOGRAPHY.monoLg}
                  color={colors.accent}
                />
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                  ELO RANK
                </Text>
              </View>
            </View>

            <View style={styles.chipRow}>
              <AnimatedTag
                label={`${settings.streakDays}d Streak · #3 Crew`}
                active
                onPress={() => router.push('/awards')}
              />
              <AnimatedTag label="Visible to Crew" variant="dark" />
              <AnimatedTag label="Gold Tier" variant="dark" />
            </View>

            <View style={styles.prGrid}>
              <View style={[styles.prCell, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}>
                <NumberOdometer value={23} style={TYPOGRAPHY.monoLg} color={colors.text} />
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>Sessions</Text>
              </View>
              <View style={[styles.prCell, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}>
                <NumberOdometer value={settings.streakDays} suffix="d" style={TYPOGRAPHY.monoLg} color={colors.text} />
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>Streak</Text>
              </View>
              <View style={[styles.prCell, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}>
                <NumberOdometer value={6} style={TYPOGRAPHY.monoLg} color={colors.text} />
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>Crew</Text>
              </View>
            </View>
          </GlassCard>

          {/* Personal Records */}
          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap8}>
                <Trophy size={16} color={colors.accent} />
                <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                  Personal Records
                </Text>
              </View>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                Big 3 Total · {benchPr + 125 + 150} {settings.unit}
              </Text>
            </View>
            <View style={styles.prGrid}>
              <View style={[styles.prCell, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>BENCH</Text>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.text }]}>
                  {benchPr} {settings.unit}
                </Text>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>+3 {settings.unit}</Text>
              </View>
              <View style={[styles.prCell, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>SQUAT</Text>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.text }]}>
                  125 {settings.unit}
                </Text>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>e1RM</Text>
              </View>
              <View style={[styles.prCell, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>DEADLIFT</Text>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.text }]}>
                  150 {settings.unit}
                </Text>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>+5 {settings.unit}</Text>
              </View>
            </View>
          </GlassCard>

          <View style={styles.prGrid}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/(tabs)')}>
              <GlassCard style={{ padding: cardPadding, gap: 4 }}>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.text }]}>2 / 3 days</Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>This week · 4.1 avg</Text>
              </GlassCard>
            </TouchableOpacity>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/awards')}>
              <GlassCard style={{ padding: cardPadding, gap: 4 }}>
                <Text style={[TYPOGRAPHY.monoLg, { color: colors.text }]}>8 Medals</Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>2 unlocked this mo</Text>
              </GlassCard>
            </TouchableOpacity>
          </View>

          {/* Targets Module */}
          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap8}>
                <Target size={16} color={colors.accent} />
                <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Targets</Text>
              </View>
              <GlassPill
                label={showAddTarget ? 'Cancel' : 'New Target'}
                icon={<Plus size={12} color={colors.accent} />}
                onPress={() => setShowAddTarget((v) => !v)}
              />
            </View>

            {showAddTarget && (
              <View style={{ gap: 8 }}>
                <TextInput
                  value={newTitle}
                  onChangeText={setNewTitle}
                  placeholder="e.g. Bench 85 kg"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { color: colors.text, borderColor: colors.softEdge, backgroundColor: colors.glassResting }]}
                />
                <View style={styles.rowGap8}>
                  <TextInput
                    value={newTargetVal}
                    onChangeText={setNewTargetVal}
                    keyboardType="numeric"
                    placeholder="85"
                    placeholderTextColor={colors.muted}
                    style={[styles.input, { flex: 1, color: colors.text, borderColor: colors.softEdge, backgroundColor: colors.glassResting }]}
                  />
                  <TextInput
                    value={newUnit}
                    onChangeText={setNewUnit}
                    placeholder="kg"
                    placeholderTextColor={colors.muted}
                    style={[styles.input, { width: 80, color: colors.text, borderColor: colors.softEdge, backgroundColor: colors.glassResting }]}
                  />
                </View>
                <GlassButton label="Save Target" onPress={handleAddTarget} />
              </View>
            )}

            <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
              IN PROGRESS ({inProgressTargets.length})
            </Text>
            {inProgressTargets.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => toggleTargetAchieved(t.id)}
                style={[styles.targetRow, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>{t.title}</Text>
                  <Text style={[TYPOGRAPHY.bodySm, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                    {t.currentVal} / {t.targetVal} {t.unit}
                  </Text>
                </View>
                <CheckCircle2 size={18} color={colors.muted} />
              </TouchableOpacity>
            ))}

            <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted, marginTop: 4 }]}>
              ACHIEVED ({achievedTargets.length})
            </Text>
            {achievedTargets.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => toggleTargetAchieved(t.id)}
                style={[styles.targetRow, { backgroundColor: colors.glassResting, borderColor: colors.softEdge }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.accent }]}>{t.title}</Text>
                  <Text style={[TYPOGRAPHY.bodySm, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                    Completed · {t.targetVal} {t.unit}
                  </Text>
                </View>
                <CheckCircle2 size={18} color={colors.accent} />
              </TouchableOpacity>
            ))}
          </GlassCard>

          {/* My Activity Sub-Tabs */}
          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>My Activity</Text>
            <View style={styles.chipRow}>
              {(
                [
                  { id: 'posts', label: `Posts (${myPosts.length})` },
                  { id: 'comments', label: `Comments (${pulseComments.length})` },
                  { id: 'saved', label: `Saved (${savedPosts.length})` },
                ] as const
              ).map((tab) => (
                <GlassPill
                  key={tab.id}
                  label={tab.label}
                  active={activityTab === tab.id}
                  onPress={() => setActivityTab(tab.id)}
                />
              ))}
            </View>

            {activityTab === 'posts' &&
              (myPosts.length === 0 ? (
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  No posts yet. Share from Pulse!
                </Text>
              ) : (
                myPosts.map((p) => (
                  <View key={p.id} style={[styles.actItem, { borderTopColor: colors.softEdge }]}>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                      {p.tag} · {p.audience}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>{p.caption}</Text>
                  </View>
                ))
              ))}

            {activityTab === 'comments' &&
              pulseComments.map((c) => (
                <View key={c.id} style={[styles.actItem, { borderTopColor: colors.softEdge }]}>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                    {c.authorAlias} · {c.timeAgo}
                  </Text>
                  <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>{c.text}</Text>
                </View>
              ))}

            {activityTab === 'saved' &&
              (savedPosts.length === 0 ? (
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  Bookmark posts in Pulse to save them here.
                </Text>
              ) : (
                savedPosts.map((p) => (
                  <View key={p.id} style={[styles.actItem, { borderTopColor: colors.softEdge }]}>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                      {p.authorAlias} · {p.tag}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>{p.caption}</Text>
                  </View>
                ))
              ))}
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
  rowGap4: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowGap12: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  prGrid: { flexDirection: 'row', gap: 10 },
  prCell: {
    flex: 1,
    padding: 12,
    borderRadius: RADII.md,
    gap: 4,
  },
  input: {
    height: 40,
    borderRadius: RADII.md,
    borderWidth: 0.5,
    paddingHorizontal: 12,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RADII.md,
  },
  actItem: {
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 4,
  },
});
