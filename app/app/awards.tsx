import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Award, Flame, Lock, Trophy } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { DieCutSticker, StickerId } from '../src/components/Stickers';
import { DepthCarousel, TextDecode } from '../src/components/motion';
import { useAppStore } from '../src/store/useAppStore';

export default function AwardsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { recentSessions, settings, appearance, triggerYoke } = useAppStore();

  const totalSets = recentSessions.reduce((a, s) => a + s.setsCompleted, 0);
  const stickerBook: { id: StickerId; label: string; unlocked: boolean; tilt: number }[] = [
    { id: 'lifting-bear', label: 'Lifting Bear', unlocked: recentSessions.length >= 1, tilt: -6 },
    { id: 'streak-flame', label: 'Streak Flame', unlocked: settings.streakDays >= 7, tilt: 5 },
    { id: 'flexing-kettlebell', label: 'Flex Kettlebell', unlocked: totalSets >= 50, tilt: -4 },
    { id: 'pr-bolt', label: 'PR Bolt', unlocked: settings.xp >= 1400, tilt: 6 },
    { id: 'crew-crown', label: 'Crew Crown', unlocked: settings.elo >= 1200, tilt: -5 },
    { id: 'hundred-club', label: '100 Club', unlocked: recentSessions.length >= 100, tilt: 4 },
  ];

  const medals = [
    {
      id: 'first',
      title: 'First Step',
      desc: 'Log your first workout',
      unlocked: recentSessions.length >= 1,
      Icon: Award,
    },
    {
      id: 'streak4',
      title: '4-Week Consistency',
      desc: 'Log 12+ sessions',
      unlocked: recentSessions.length >= 12,
      Icon: Flame,
    },
    {
      id: 'sets50',
      title: '50 Sets Club',
      desc: 'Complete 50 working sets',
      unlocked: totalSets >= 50,
      Icon: Trophy,
    },
    {
      id: 'titan',
      title: '100 Sessions',
      desc: 'Log 100 total workouts',
      unlocked: recentSessions.length >= 100,
      Icon: Lock,
    },
  ];

  const ranking = [
    { rank: '#1', name: 'Alex R.', streak: '19d', xp: '1,680 XP', isYou: false },
    { rank: '#2', name: 'Maya K.', streak: '16d', xp: '1,540 XP', isYou: false },
    {
      rank: '#3',
      name: 'You',
      streak: `${settings.streakDays}d`,
      xp: `${settings.xp.toLocaleString()} XP`,
      isYou: true,
    },
  ];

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
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[
                styles.backBtn,
                { backgroundColor: colors.glassElevated, borderColor: colors.softEdge },
              ]}
            >
              <ArrowLeft size={18} color={colors.text} />
            </TouchableOpacity>
            <View>
              <TextDecode text="Medals" style={TYPOGRAPHY.headlineMd} color={colors.text} />
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                {medals.filter((m) => m.unlocked).length} / {medals.length} unlocked
              </Text>
            </View>
          </View>

          {/* Crew Ranking Card */}
          <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
            <View style={styles.rowBetween}>
              <View style={styles.rowGap6}>
                <Flame size={16} color={colors.accent} />
                <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>Crew Ranking</Text>
              </View>
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                {settings.streakDays}d Streak · {settings.xp.toLocaleString()} XP
              </Text>
            </View>

            <View style={{ gap: 8 }}>
              {ranking.map((row) => (
                <View
                  key={row.rank}
                  style={[
                    styles.rankRow,
                    {
                      backgroundColor: colors.glassResting,
                      borderColor: row.isYou ? colors.accent : colors.softEdge,
                    },
                  ]}
                >
                  <Text style={[TYPOGRAPHY.monoMd, { color: colors.accent, width: 32 }]}>
                    {row.rank}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                      {row.name}{' '}
                      <Text style={{ color: colors.muted, fontWeight: '400' }}>
                        {row.streak} · {row.xp}
                      </Text>
                    </Text>
                  </View>
                  {row.isYou ? (
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                      Momentum II
                    </Text>
                  ) : (
                    <GlassPill
                      label="Push"
                      onPress={() => triggerYoke(`Pushed ${row.name}!`, 15)}
                    />
                  )}
                </View>
              ))}
            </View>
          </GlassCard>

          <View style={styles.grid}>
            {medals.map(({ id, title, desc, unlocked, Icon }) => (
              <GlassCard
                key={id}
                style={{
                  width: '48%',
                  padding: cardPadding,
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <View
                  style={[
                    styles.circle,
                    unlocked
                      ? { backgroundColor: colors.accent }
                      : {
                          backgroundColor: colors.glassNeutral,
                          borderWidth: 1,
                          borderColor: colors.softEdge,
                        },
                  ]}
                >
                  <Icon size={24} color={unlocked ? colors.onAccent : colors.muted} />
                </View>
                <Text style={[TYPOGRAPHY.titleMd, { color: colors.text, textAlign: 'center' }]}>
                  {title}
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, textAlign: 'center' }]}>
                  {desc}
                </Text>
              </GlassCard>
            ))}
          </View>

          {appearance.showStickers !== false && (
            <GlassCard style={{ paddingVertical: cardPadding, gap: 14 }}>
              <View style={[styles.rowBetween, { paddingHorizontal: cardPadding }]}>
                <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>Sticker Book</Text>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.lavender }]}>
                  {stickerBook.filter((s) => s.unlocked).length} / {stickerBook.length} collected
                </Text>
              </View>
              <DepthCarousel
                data={stickerBook}
                itemWidth={132}
                gap={10}
                sidePadding={cardPadding}
                keyExtractor={(st) => st.id}
                renderItem={(st) => (
                  <View
                    style={[
                      styles.stickerCell,
                      {
                        backgroundColor: colors.glassNeutral,
                        borderRadius: RADII.lg,
                        paddingVertical: 14,
                      },
                    ]}
                  >
                    <DieCutSticker
                      id={st.id}
                      size={86}
                      tiltDeg={st.tilt}
                      locked={!st.unlocked}
                      label={st.label}
                    />
                  </View>
                )}
              />
            </GlassCard>
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowGap6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 0.5,
    gap: 8,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  circle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  stickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  stickerCell: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 4,
  },
});
