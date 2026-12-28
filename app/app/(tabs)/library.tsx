import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, Search, Star } from 'lucide-react-native';
import { COLORS, RADII, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { Rise } from '../../src/components/Rise';
import { exerciseRepo } from '../../src/db/repos';
import { Exercise } from '../../src/types/models';

const MUSCLES = ['All', 'chest', 'back', 'quads', 'shoulders', 'biceps', 'triceps', 'core'];

export default function LibraryScreen() {
  const router = useRouter();
  const { pagePadding, cardGap } = useResponsive();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [exercises, setExercises] = useState<Exercise[]>([]);

  const load = async () => {
    const res = await exerciseRepo.search(query, muscle);
    setExercises(res.slice(0, 50));
  };

  useEffect(() => {
    load();
  }, [query, muscle]);

  const handleToggleFav = async (id: string) => {
    await exerciseRepo.toggleFavorite(id);
    load();
  };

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
                  488 VETTED MOVES
                </Text>
                <Text style={[TYPOGRAPHY.headlineLg, { color: COLORS.softWhite }]}>
                  Exercises Library
                </Text>
              </View>
              <View style={styles.rowGap8}>
                <GlassPill label="Places" onPress={() => router.push('/places')} />
                <GlassPill label="Routines" onPress={() => router.push('/routines')} />
              </View>
            </View>
          </Rise>

          <Rise index={1}>
            <GlassCard style={styles.searchBox}>
              <Search size={17} color={COLORS.mutedText} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search exercise or equipment..."
                placeholderTextColor={COLORS.mutedText}
                style={[TYPOGRAPHY.bodyMd, styles.searchInput]}
              />
            </GlassCard>
          </Rise>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {MUSCLES.map((m) => (
              <GlassPill
                key={m}
                label={m === 'All' ? 'All' : m.charAt(0).toUpperCase() + m.slice(1)}
                active={muscle === m}
                onPress={() => setMuscle(m)}
              />
            ))}
          </ScrollView>

          <View style={{ gap: 10 }}>
            {exercises.map((ex) => (
              <TouchableOpacity
                key={ex.id}
                onPress={() => router.push(`/exercise/${ex.id}`)}
                activeOpacity={0.85}
              >
                <GlassCard style={styles.exRow}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>{ex.name}</Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                      {ex.equipment} · {ex.primary} · {ex.difficulty}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => handleToggleFav(ex.id)} style={{ padding: 6 }}>
                    <Star
                      size={18}
                      color={ex.isFavorite ? COLORS.champagneGold : COLORS.mutedText}
                      fill={ex.isFavorite ? COLORS.champagneGold : 'none'}
                    />
                  </TouchableOpacity>
                  <ChevronRight size={17} color={COLORS.mutedText} />
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  rowGap8: { flexDirection: 'row', gap: 8, marginTop: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.md,
  },
  searchInput: { flex: 1, color: COLORS.softWhite },
  chipRow: { gap: 8, paddingVertical: 2 },
  exRow: { padding: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
