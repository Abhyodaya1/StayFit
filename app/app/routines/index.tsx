import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Play } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { AnimatedTag, DepthCarousel, NumberOdometer, TextDecode } from '../../src/components/motion';
import { useAppStore } from '../../src/store/useAppStore';
import { exerciseRepo } from '../../src/db/repos';

export default function RoutinesScreen() {
  const router = useRouter();
  const colors = useThemeColors();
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
              <TextDecode
                text="Routines & Plans"
                style={TYPOGRAPHY.headlineMd}
                color={COLORS.softWhite}
              />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                PPL &amp; Upper/Lower rotations
              </Text>
            </View>
          </View>

          {routines.length > 1 && (
            <View style={{ marginHorizontal: -pagePadding }}>
              <DepthCarousel
                data={routines}
                itemWidth={268}
                gap={10}
                sidePadding={pagePadding}
                keyExtractor={(rot) => `deck-${rot.id}`}
                renderItem={(rot) => (
                  <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 10 }}>
                    <View style={styles.rowBetween}>
                      <Text
                        numberOfLines={1}
                        style={[TYPOGRAPHY.titleLg, { color: colors.text, flex: 1 }]}
                      >
                        {rot.name}
                      </Text>
                      <NumberOdometer
                        value={rot.exerciseIds.length}
                        suffix=" moves"
                        style={TYPOGRAPHY.labelSm}
                        color={colors.accent}
                      />
                    </View>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {rot.muscles.slice(0, 3).map((m) => (
                        <AnimatedTag key={m} label={m} variant="dark" />
                      ))}
                    </View>
                    <GlassPill
                      label="Start"
                      active
                      icon={<Play size={12} color={colors.onAccent} fill={colors.onAccent} />}
                      onPress={() => handleStartRoutine(rot.id, rot.name, rot.exerciseIds)}
                    />
                  </GlassCard>
                )}
              />
            </View>
          )}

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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
});
