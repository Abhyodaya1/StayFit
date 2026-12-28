import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, ChevronRight, MapPin, Play, Search, Star } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { BodyMap, MuscleGroup } from '../../src/components/BodyMap';
import { Rise } from '../../src/components/Rise';
import { exerciseRepo } from '../../src/db/repos';
import { useAppStore } from '../../src/store/useAppStore';
import { Exercise, GoalMode } from '../../src/types/models';

const LIB_MUSCLES = ['All', 'chest', 'back', 'quads', 'shoulders', 'biceps', 'triceps', 'core'];
const GOAL_MODES: { id: GoalMode; label: string; hint: string }[] = [
  { id: 'cut', label: 'Cut', hint: 'Higher density · 60s rest · keep strength' },
  { id: 'bulk', label: 'Bulk', hint: 'Progressive overload · 90–120s rest' },
  { id: 'maintain', label: 'Maintain', hint: 'Balanced weekly volume · steady pace' },
  { id: 'protect', label: 'Protect', hint: 'Joint-friendly load · zero ELO penalty' },
];

export default function TrainScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const {
    activePlace,
    routines,
    settings,
    scannedGear,
    updateSetting,
    startLiveSession,
  } = useAppStore();

  const [section, setSection] = useState<'bodymap' | 'library' | 'routines'>('bodymap');

  // Body Map state
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>(['chest', 'triceps']);
  const [viewFilter, setViewFilter] = useState<'both' | 'front' | 'back'>('both');
  const [duration, setDuration] = useState<'15m' | '30m' | '45m'>('30m');
  const [suggested, setSuggested] = useState<Exercise[]>([]);

  // Library state
  const [query, setQuery] = useState('');
  const [libMuscle, setLibMuscle] = useState('All');
  const [libExercises, setLibExercises] = useState<Exercise[]>([]);

  const toggleMuscle = (m: MuscleGroup) => {
    setSelectedMuscles((prev) =>
      prev.includes(m) ? (prev.length > 1 ? prev.filter((x) => x !== m) : prev) : [...prev, m]
    );
  };

  const limit = duration === '15m' ? 2 : duration === '45m' ? 5 : 3;

  useEffect(() => {
    (async () => {
      const equip = scannedGear && scannedGear.length > 0 ? scannedGear : activePlace?.equipment || [];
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
  }, [selectedMuscles, activePlace?.equipment, scannedGear, limit]);

  const loadLibrary = async () => {
    const res = await exerciseRepo.search(query, libMuscle);
    setLibExercises(res.slice(0, 50));
  };

  useEffect(() => {
    if (section === 'library') {
      loadLibrary();
    }
  }, [section, query, libMuscle]);

  const handleToggleFav = async (id: string) => {
    await exerciseRepo.toggleFavorite(id);
    loadLibrary();
  };

  const handleStartRoutine = async (title: string, ids: string[], routineId: string) => {
    const list = await exerciseRepo.getByIds(ids);
    if (list.length === 0) return;
    startLiveSession(title, list, routineId);
    router.push('/session');
  };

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
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>TRAIN</Text>
                <Text style={[TYPOGRAPHY.headlineLg, { color: colors.text }]}>
                  {section === 'bodymap'
                    ? 'Build Session'
                    : section === 'library'
                    ? 'Exercise Library'
                    : 'Routines & Goal'}
                </Text>
              </View>
              <View style={styles.rowGap8}>
                <GlassPill
                  label="Scan"
                  icon={<Camera size={13} color={colors.accent} />}
                  onPress={() => router.push('/scan')}
                />
                <GlassPill
                  label={activePlace?.name || 'Places'}
                  icon={<MapPin size={13} color={colors.accent} />}
                  onPress={() => router.push('/places')}
                />
              </View>
            </View>
          </Rise>

          {/* Top Section Switcher */}
          <Rise index={1}>
            <GlassCard style={{ padding: 6 }}>
              <View style={styles.rowGap6}>
                {(
                  [
                    { id: 'bodymap', label: 'Body Map' },
                    { id: 'library', label: 'Library' },
                    { id: 'routines', label: 'Routines' },
                  ] as const
                ).map((tab) => {
                  const active = section === tab.id;
                  return (
                    <TouchableOpacity
                      key={tab.id}
                      onPress={() => setSection(tab.id)}
                      activeOpacity={0.85}
                      style={[
                        styles.switchTab,
                        { backgroundColor: active ? colors.accent : 'transparent' },
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.labelMd,
                          { color: active ? colors.onAccent : colors.muted },
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </GlassCard>
          </Rise>

          {section === 'bodymap' && (
            <>
              {scannedGear && scannedGear.length > 0 && (
                <GlassCard style={{ padding: 12 }}>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.accent }]}>
                    Gear Unlocked filter active: {scannedGear.join(', ')}
                  </Text>
                </GlassCard>
              )}

              <Rise index={2}>
                <GlassCard style={{ padding: cardPadding, gap: 12 }}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                        Target muscles
                      </Text>
                      <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent }]}>
                        {titleLabel}
                      </Text>
                    </View>
                    <View style={styles.rowGap6}>
                      {(['both', 'front', 'back'] as const).map((v) => (
                        <GlassPill
                          key={v}
                          label={v.toUpperCase()}
                          active={viewFilter === v}
                          onPress={() => setViewFilter(v)}
                        />
                      ))}
                    </View>
                  </View>

                  <BodyMap
                    selected={selectedMuscles}
                    onToggleMuscle={toggleMuscle}
                    viewFilter={viewFilter}
                    interactive
                    height={275}
                  />

                  <View style={styles.chipRow}>
                    {(
                      ['chest', 'back', 'legs', 'shoulders', 'biceps', 'triceps', 'core'] as MuscleGroup[]
                    ).map((m) => (
                      <GlassPill
                        key={m}
                        label={m.charAt(0).toUpperCase() + m.slice(1)}
                        active={selectedMuscles.includes(m)}
                        onPress={() => toggleMuscle(m)}
                      />
                    ))}
                  </View>

                  <View style={styles.chipRow}>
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

              <Rise index={3}>
                <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                    Suggested Moves ({suggested.length})
                  </Text>
                  <View style={{ gap: 10 }}>
                    {suggested.map((ex) => (
                      <TouchableOpacity
                        key={ex.id}
                        onPress={() => router.push(`/exercise/${ex.id}`)}
                        activeOpacity={0.85}
                        style={[
                          styles.moveRow,
                          {
                            backgroundColor: colors.glassResting,
                            borderColor: colors.softEdge,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                            {ex.name}
                          </Text>
                          <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                            {ex.primary} · {ex.equipment}
                          </Text>
                        </View>
                        <ChevronRight size={18} color={colors.muted} />
                      </TouchableOpacity>
                    ))}
                  </View>

                  <GlassButton
                    label={`Start ${titleLabel} (${duration})`}
                    onPress={() => {
                      if (suggested.length === 0) return;
                      startLiveSession(`${titleLabel} (${duration})`, suggested);
                      router.push('/session');
                    }}
                  />
                </GlassCard>
              </Rise>
            </>
          )}

          {section === 'library' && (
            <>
              <GlassCard style={{ paddingHorizontal: 14, paddingVertical: 10 }}>
                <View style={styles.rowGap8}>
                  <Search size={18} color={colors.muted} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search 488 exercises or equipment..."
                    placeholderTextColor={colors.muted}
                    style={[TYPOGRAPHY.bodyMd, { color: colors.text, flex: 1, height: 34 }]}
                  />
                </View>
              </GlassCard>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {LIB_MUSCLES.map((m) => (
                  <GlassPill
                    key={m}
                    label={m.charAt(0).toUpperCase() + m.slice(1)}
                    active={libMuscle === m}
                    onPress={() => setLibMuscle(m)}
                  />
                ))}
              </ScrollView>

              <View style={{ gap: 10 }}>
                {libExercises.map((ex) => (
                  <GlassCard key={ex.id} style={{ padding: 14 }}>
                    <TouchableOpacity
                      onPress={() => router.push(`/exercise/${ex.id}`)}
                      activeOpacity={0.85}
                      style={styles.rowBetween}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>{ex.name}</Text>
                        <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                          {ex.primary} · {ex.equipment} · {ex.difficulty}
                        </Text>
                      </View>
                      <View style={styles.rowGap10}>
                        <TouchableOpacity
                          onPress={() => handleToggleFav(ex.id)}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                          <Star
                            size={18}
                            color={ex.isFavorite ? colors.accent : colors.muted}
                            fill={ex.isFavorite ? colors.accent : 'transparent'}
                          />
                        </TouchableOpacity>
                        <ChevronRight size={18} color={colors.muted} />
                      </View>
                    </TouchableOpacity>
                  </GlassCard>
                ))}
              </View>
            </>
          )}

          {section === 'routines' && (
            <>
              <GlassCard style={{ padding: cardPadding, gap: 10 }}>
                <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Goal Mode</Text>
                <View style={styles.chipRow}>
                  {GOAL_MODES.map((g) => (
                    <GlassPill
                      key={g.id}
                      label={g.label}
                      active={settings.goalMode === g.id}
                      onPress={() => updateSetting('goalMode', g.id)}
                    />
                  ))}
                </View>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  {GOAL_MODES.find((g) => g.id === settings.goalMode)?.hint}
                </Text>
              </GlassCard>

              {routines.map((rt) => (
                <GlassCard key={rt.id} variant="elevated" style={{ padding: cardPadding, gap: 10 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>{rt.name}</Text>
                      <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                        {rt.exerciseIds.length} exercises · {rt.muscles.join(', ')}
                      </Text>
                    </View>
                    <GlassPill
                      label="Start"
                      active
                      icon={<Play size={12} color={colors.onAccent} fill={colors.onAccent} />}
                      onPress={() => handleStartRoutine(rt.name, rt.exerciseIds, rt.id)}
                    />
                  </View>
                </GlassCard>
              ))}

              <GlassButton
                label="Manage All Routines"
                variant="secondary"
                onPress={() => router.push('/routines')}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowGap10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchTab: {
    flex: 1,
    height: 38,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
});
