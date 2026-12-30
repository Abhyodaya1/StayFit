import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { AnimatedTag, TextDecode } from '../src/components/motion';
import { BodyMap, MuscleGroup } from '../src/components/BodyMap';
import { progressRepo } from '../src/db/repos';
import { useAppStore } from '../src/store/useAppStore';

export default function MuscleTimelineScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { settings } = useAppStore();

  const [days, setDays] = useState<15 | 30 | 60 | 90>(30);
  const [volumes, setVolumes] = useState<Record<string, number>>({});

  useEffect(() => {
    progressRepo.getMuscleVolume(days).then(setVolumes);
  }, [days]);

  const trainedMuscles = Object.keys(volumes).filter((m) =>
    ['chest', 'back', 'legs', 'shoulders', 'biceps', 'triceps', 'core', 'quads'].includes(m)
  );
  const mapped: MuscleGroup[] = trainedMuscles.map((m) => (m === 'quads' ? 'legs' : (m as MuscleGroup)));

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
              <TextDecode
                text="Muscle Timeline"
                style={TYPOGRAPHY.headlineMd}
                color={COLORS.softWhite}
              />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Built from your logged sets
              </Text>
            </View>
          </View>

          <View style={styles.rangeRow}>
            {([15, 30, 60, 90] as const).map((d) => (
              <AnimatedTag
                key={d}
                label={`${d}d`}
                active={days === d}
                onPress={() => setDays(d)}
                style={{ flex: 1 }}
              />
            ))}
          </View>

          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
              Last {days} days
            </Text>
            <BodyMap selected={mapped.length > 0 ? mapped : ['chest', 'back', 'legs']} height={190} />
          </GlassCard>

          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
              Volume by Muscle
            </Text>
            {Object.entries(volumes).map(([m, vol]) => (
              <View key={m} style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite, textTransform: 'capitalize' }]}>
                  {m}
                </Text>
                <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>
                  {vol.toLocaleString()} {settings.unit}
                </Text>
              </View>
            ))}
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeRow: { flexDirection: 'row', gap: 8 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutralBorder,
  },
});
