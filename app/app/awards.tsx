import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Award, Flame, Lock, Trophy } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassCanvas, GlassCard } from '../src/components/glass';
import { useAppStore } from '../src/store/useAppStore';

export default function AwardsScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { recentSessions } = useAppStore();

  const totalSets = recentSessions.reduce((a, s) => a + s.setsCompleted, 0);
  const medals = [
    { id: 'first', title: 'First Step', desc: 'Log your first workout', unlocked: recentSessions.length >= 1, Icon: Award },
    { id: 'streak4', title: '4-Week Consistency', desc: 'Log 12+ sessions', unlocked: recentSessions.length >= 12, Icon: Flame },
    { id: 'sets50', title: '50 Sets Club', desc: 'Complete 50 working sets', unlocked: totalSets >= 50, Icon: Trophy },
    { id: 'titan', title: '100 Sessions', desc: 'Log 100 total workouts', unlocked: recentSessions.length >= 100, Icon: Lock },
  ];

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
            <View>
              <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>Medals</Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                {medals.filter((m) => m.unlocked).length} / {medals.length} unlocked
              </Text>
            </View>
          </View>

          <View style={styles.grid}>
            {medals.map(({ id, title, desc, unlocked, Icon }) => (
              <GlassCard key={id} style={{ width: '48%', padding: cardPadding, gap: 10, alignItems: 'center' }}>
                <View style={[styles.circle, unlocked ? styles.circleUnlocked : styles.circleLocked]}>
                  <Icon size={24} color={unlocked ? COLORS.abyssalTeal : COLORS.mutedText} />
                </View>
                <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite, textAlign: 'center' }]}>
                  {title}
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText, textAlign: 'center' }]}>
                  {desc}
                </Text>
              </GlassCard>
            ))}
          </View>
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  circle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  circleUnlocked: { backgroundColor: COLORS.champagneGold },
  circleLocked: { backgroundColor: COLORS.glassBlankNeutral, borderWidth: 1, borderColor: COLORS.neutralBorder },
});
