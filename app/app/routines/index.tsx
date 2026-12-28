import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Play } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { useAppStore } from '../../src/store/useAppStore';
import { exerciseRepo } from '../../src/db/repos';

export default function RoutinesScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { routines, startLiveSession } = useAppStore();

  const handleStartRoutine = async (routineId: string, name: string, exerciseIds: string[]) => {
    const exList = await exerciseRepo.getByIds(exerciseIds);
    startLiveSession(name, exList, routineId);
    router.push('/session');
  };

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
              <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>
                Routines &amp; Plans
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                PPL &amp; Upper/Lower rotations
              </Text>
            </View>
          </View>

          {routines.map((rot) => (
            <GlassCard key={rot.id} style={{ padding: cardPadding, gap: 10 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[TYPOGRAPHY.titleLg, { color: COLORS.softWhite }]}>{rot.name}</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                    {rot.exerciseIds.length} moves · {rot.muscles.join(', ')}
                  </Text>
                </View>
                <GlassPill
                  label="Start"
                  active
                  icon={<Play size={12} color={COLORS.abyssalTeal} fill={COLORS.abyssalTeal} />}
                  onPress={() => handleStartRoutine(rot.id, rot.name, rot.exerciseIds)}
                />
              </View>
            </GlassCard>
          ))}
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
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
});
