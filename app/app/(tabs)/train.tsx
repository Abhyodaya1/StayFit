import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, MapPin } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { BodyMap, MuscleGroup } from '../../src/components/BodyMap';
import { Rise } from '../../src/components/Rise';
import { exerciseRepo } from '../../src/db/repos';
import { useAppStore } from '../../src/store/useAppStore';
import { Exercise } from '../../src/types/models';

export default function TrainBodyMapScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { activePlace, startLiveSession } = useAppStore();

  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>(['chest', 'triceps']);
  const [duration, setDuration] = useState<'15m' | '30m' | '45m'>('30m');
  const [suggested, setSuggested] = useState<Exercise[]>([]);

  const toggleMuscle = (m: MuscleGroup) => {
    setSelectedMuscles((prev) =>
      prev.includes(m) ? (prev.length > 1 ? prev.filter((x) => x !== m) : prev) : [...prev, m]
    );
  };

  const limit = duration === '15m' ? 2 : duration === '45m' ? 5 : 3;

  useEffect(() => {
    (async () => {
      const equip = activePlace?.equipment || [];
      const results = await exerciseRepo.search('', selectedMuscles[0], equip);
      const secondary =
        selectedMuscles.length > 1
          ? await exerciseRepo.search('', selectedMuscles[1], equip)
          : [];
      const combined = [...results.slice(0, Math.ceil(limit / 2)), ...secondary];
      const uniqueMap = new Map<string, Exercise>();
      for (const item of combined) {
        if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
      }
      const merged = Array.from(uniqueMap.values()).slice(0, limit);
      setSuggested(merged.length > 0 ? merged : results.slice(0, limit));
    })();
  }, [selectedMuscles, activePlace?.equipment, limit]);

  const titleLabel = selectedMuscles
    .map((m) => m.charAt(0).toUpperCase() + m.slice(1))
    .join(' & ');

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 110,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Rise index={0}>
            <View style={styles.header}>
              <View>
                <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>
                  TRAIN · BODY MAP
                </Text>
                <Text style={[TYPOGRAPHY.headlineLg, { color: COLORS.softWhite }]}>
                  Build your session
                </Text>
              </View>
              <GlassPill
                label={activePlace?.name || 'Local Gym'}
                icon={<MapPin size={13} color={COLORS.champagneGold} />}
                onPress={() => router.push('/places')}
              />
            </View>
          </Rise>

          <Rise index={1}>
            <GlassCard style={{ padding: cardPadding, gap: 12 }}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                  Target muscles
                </Text>
                <Text style={[TYPOGRAPHY.labelMd, { color: COLORS.champagneGold }]}>
                  {titleLabel}
                </Text>
              </View>

              <BodyMap
                selected={selectedMuscles}
                onToggleMuscle={toggleMuscle}
                interactive
                height={275}
              />

              <View style={styles.durRow}>
                {(['15m', '30m', '45m'] as const).map((d) => (
                  <GlassPill
                    key={d}
                    label={d}
                    active={duration === d}
                    onPress={() => setDuration(d)}
                  />
                ))}
              </View>
            </GlassCard>
          </Rise>

          <Rise index={2}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                Suggested Moves ({suggested.length})
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                {activePlace?.equipment.length || 0} gear active
              </Text>
            </View>

            <View style={{ gap: 10, marginTop: 10 }}>
              {suggested.map((ex) => (
                <TouchableOpacity
                  key={ex.id}
                  onPress={() => router.push(`/exercise/${ex.id}`)}
                  activeOpacity={0.85}
                >
                  <GlassCard style={styles.exCard}>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>{ex.name}</Text>
                      <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                        {ex.equipment} · {ex.primary} · {ex.difficulty}
                      </Text>
                    </View>
                    <ChevronRight size={18} color={COLORS.mutedText} />
                  </GlassCard>
                </TouchableOpacity>
              ))}
            </View>
          </Rise>

          <Rise index={3}>
            <GlassButton
              label={`Start Session (${suggested.length} moves)`}
              onPress={() => {
                startLiveSession(titleLabel || 'Custom Session', suggested);
                router.push('/session');
              }}
            />
          </Rise>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  durRow: { flexDirection: 'row', gap: 8, paddingTop: 4 },
  exCard: { padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
