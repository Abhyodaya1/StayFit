import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Camera,
  ChevronRight,
  MapPin,
  Play,
  Plus,
  Search,
  Star,
  X,
  Zap,
} from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { BodyMap, MuscleGroup } from '../../src/components/BodyMap';
import { CrewStatusStrip } from '../../src/components/CrewStatusStrip';
import { Rise } from '../../src/components/Rise';
import { exerciseRepo } from '../../src/db/repos';
import { useAppStore } from '../../src/store/useAppStore';
import { Exercise, GoalMode } from '../../src/types/models';

const LIB_MUSCLES = ['All', 'chest', 'back', 'quads', 'shoulders', 'biceps', 'triceps', 'core'];
const PLAN_MODES: { id: string; label: string; meta: string; goal: GoalMode }[] = [
  { id: 'grind', label: 'Grind', meta: '12–15 REPS · 60S REST', goal: 'cut' },
  { id: 'cut', label: 'Cut', meta: '10–12 REPS · 60S REST', goal: 'cut' },
  { id: 'build', label: 'Build', meta: '8–12 REPS · 90S REST', goal: 'bulk' },
  { id: 'usual', label: 'Usual', meta: '6–10 REPS · 120S REST', goal: 'maintain' },
];

const EXISTING_SPLITS = [
  { id: 'ppl2', name: 'PPL × 2', days: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs', 'Rest'] },
  { id: 'pplc', name: 'PPL + Core', days: ['Push', 'Pull', 'Legs', 'Core', 'Upper', 'Lower', 'Rest'] },
  { id: 'bro', name: 'Body Part', days: ['Chest', 'Back', 'Shoulders', 'Legs', 'Arms', 'Core', 'Rest'] },
];

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FOCUS_OPTIONS = ['Push', 'Pull', 'Legs', 'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Rest'];

export default function TrainScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const {
    activePlace,
    routines,
    scannedGear,
    updateSetting,
    saveRoutine,
    startLiveSession,
  } = useAppStore();

  const [section, setSection] = useState<'bodymap' | 'library' | 'routines'>('bodymap');
  const [planModeId, setPlanModeId] = useState('build');
  const [plannerTab, setPlannerTab] = useState<'today' | 'existing' | 'new'>('today');

  // Body Map state
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>(['chest', 'triceps']);
  const [viewFilter, setViewFilter] = useState<'both' | 'front' | 'back'>('both');
  const [duration, setDuration] = useState<'15m' | '30m' | '45m'>('30m');
  const [suggested, setSuggested] = useState<Exercise[]>([]);

  // Existing Plan state
  const [splitIdx, setSplitIdx] = useState(0);
  const [customDays, setCustomDays] = useState<string[]>(EXISTING_SPLITS[0].days);
  const [activeDayIdx, setActiveDayIdx] = useState(0);

  // New Plan state
  const [newPlanHorizon, setNewPlanHorizon] = useState<'1 Day' | 'Weekly' | 'Monthly'>('Weekly');
  const [newPlanName, setNewPlanName] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Add Exercise Picker Modal
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerExpandAll, setPickerExpandAll] = useState(false);
  const [pickerMuscleFilter, setPickerMuscleFilter] = useState<string>('All');
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerResults, setPickerResults] = useState<Exercise[]>([]);

  // Library state
  const [query, setQuery] = useState('');
  const [libMuscle, setLibMuscle] = useState('All');
  const [libExercises, setLibExercises] = useState<Exercise[]>([]);

  const activePlanMode = PLAN_MODES.find((p) => p.id === planModeId) || PLAN_MODES[2];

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

  useEffect(() => {
    if (!pickerOpen) return;
    (async () => {
      if (pickerExpandAll) {
        const res = await exerciseRepo.search(pickerQuery, pickerMuscleFilter);
        setPickerResults(res);
      } else {
        const groups = await Promise.all(
          selectedMuscles.map((m) => exerciseRepo.search(pickerQuery, m === 'legs' ? 'quads' : m))
        );
        const map = new Map<string, Exercise>();
        for (const list of groups) {
          for (const ex of list) {
            if (!map.has(ex.id)) map.set(ex.id, ex);
          }
        }
        setPickerResults(Array.from(map.values()));
      }
    })();
  }, [pickerOpen, pickerExpandAll, pickerMuscleFilter, pickerQuery, selectedMuscles]);

  const loadLibrary = async () => {
    const res = await exerciseRepo.search(query, libMuscle);
    setLibExercises(res.slice(0, 50));
  };

  useEffect(() => {
    if (section === 'library') loadLibrary();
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

  const equipCount =
    scannedGear && scannedGear.length > 0
      ? scannedGear.length
      : activePlace?.equipment.length || 6;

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
          {/* Top Segmented Header */}
          <Rise index={0}>
            <View style={styles.header}>
              <View
                style={[
                  styles.topSegment,
                  { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
                ]}
              >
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
                        styles.topSegBtn,
                        { backgroundColor: active ? colors.glassElevated : 'transparent' },
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.labelSm,
                          { color: active ? colors.text : colors.muted },
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.rowGap8}>
                <TouchableOpacity
                  onPress={() => router.push('/scan')}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: colors.glassElevated, borderColor: colors.softEdge },
                  ]}
                >
                  <Camera size={16} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => router.push('/places')}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: colors.glassElevated, borderColor: colors.softEdge },
                  ]}
                >
                  <MapPin size={16} color={colors.accent} />
                </TouchableOpacity>
              </View>
            </View>
          </Rise>

          {/* Status Strip */}
          <Rise index={1}>
            <CrewStatusStrip rightLabel="+180 XP today" />
          </Rise>

          {section === 'bodymap' && (
            <>
              {/* PLAN MODE Card */}
              <Rise index={2}>
                <GlassCard style={{ padding: 14, gap: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>PLAN MODE</Text>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                      {activePlanMode.meta}
                    </Text>
                  </View>
                  <View style={styles.rowGap6}>
                    {PLAN_MODES.map((pm) => {
                      const active = planModeId === pm.id;
                      return (
                        <TouchableOpacity
                          key={pm.id}
                          onPress={() => {
                            setPlanModeId(pm.id);
                            updateSetting('goalMode', pm.goal);
                          }}
                          style={[
                            styles.modeBtn,
                            {
                              backgroundColor: active ? colors.glassElevated : colors.glassResting,
                              borderColor: active ? colors.softEdge : 'transparent',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              TYPOGRAPHY.labelMd,
                              { color: active ? colors.text : colors.muted },
                            ]}
                          >
                            {pm.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </GlassCard>
              </Rise>

              {/* Today | Existing Plan | New Plan Switcher */}
              <Rise index={3}>
                <GlassCard style={{ padding: 5 }}>
                  <View style={styles.rowGap6}>
                    {(
                      [
                        { id: 'today', label: 'Today' },
                        { id: 'existing', label: 'Existing Plan' },
                        { id: 'new', label: 'New Plan' },
                      ] as const
                    ).map((t) => {
                      const active = plannerTab === t.id;
                      return (
                        <TouchableOpacity
                          key={t.id}
                          onPress={() => setPlannerTab(t.id)}
                          style={[
                            styles.switchTab,
                            { backgroundColor: active ? colors.glassElevated : 'transparent' },
                          ]}
                        >
                          <Text
                            style={[
                              TYPOGRAPHY.labelSm,
                              { color: active ? colors.text : colors.muted },
                            ]}
                          >
                            {t.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </GlassCard>
              </Rise>

              {plannerTab === 'today' && (
                <>
                  <Rise index={4}>
                    <GlassCard style={{ padding: cardPadding, gap: 12 }}>
                      <View style={styles.rowBetween}>
                        <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text, flex: 1 }]}>
                          Target{' '}
                          <Text style={{ color: colors.muted, fontWeight: '500' }}>
                            {titleLabel}
                          </Text>
                        </Text>
                        <View style={styles.rowGap6}>
                          {(['front', 'back', 'both'] as const).map((v) => (
                            <GlassPill
                              key={v}
                              label={v === 'both' ? 'Both' : v.charAt(0).toUpperCase() + v.slice(1)}
                              active={viewFilter === v}
                              onPress={() => setViewFilter(v)}
                            />
                          ))}
                        </View>
                      </View>

                      <BodyMap
                        selected={selectedMuscles}
                        onToggleMuscle={toggleMuscle}
                        showChips={false}
                        viewFilter={viewFilter}
                        interactive
                        height={265}
                      />

                      <View style={styles.chipRow}>
                        {(
                          [
                            'chest',
                            'back',
                            'legs',
                            'shoulders',
                            'biceps',
                            'triceps',
                            'core',
                          ] as MuscleGroup[]
                        ).map((m) => (
                          <GlassPill
                            key={m}
                            label={m.charAt(0).toUpperCase() + m.slice(1)}
                            active={selectedMuscles.includes(m)}
                            onPress={() => toggleMuscle(m)}
                          />
                        ))}
                      </View>

                      <View style={styles.rowBetween}>
                        <View style={styles.rowGap6}>
                          {(['15m', '30m', '45m'] as const).map((d) => (
                            <GlassPill
                              key={d}
                              label={d}
                              active={duration === d}
                              onPress={() => setDuration(d)}
                            />
                          ))}
                        </View>
                        <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                          {equipCount} gear active
                        </Text>
                      </View>
                    </GlassCard>
                  </Rise>
                </>
              )}

              {plannerTab === 'existing' && (
                <GlassCard style={{ padding: cardPadding, gap: 12 }}>
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Weekly Split</Text>
                  <View style={styles.chipRow}>
                    {EXISTING_SPLITS.map((sp, i) => (
                      <GlassPill
                        key={sp.id}
                        label={sp.name}
                        active={splitIdx === i}
                        onPress={() => {
                          setSplitIdx(i);
                          setCustomDays([...sp.days]);
                        }}
                      />
                    ))}
                  </View>

                  <View style={styles.dayStrip}>
                    {DAY_LABELS.map((dl, idx) => {
                      const active = activeDayIdx === idx;
                      return (
                        <TouchableOpacity
                          key={dl}
                          onPress={() => setActiveDayIdx(idx)}
                          style={[
                            styles.dayPill,
                            {
                              backgroundColor: active ? colors.accent : colors.glassResting,
                              borderColor: active ? colors.accent : colors.softEdge,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              TYPOGRAPHY.labelSm,
                              { color: active ? colors.onAccent : colors.text },
                            ]}
                          >
                            {dl}
                          </Text>
                          <Text
                            style={[
                              TYPOGRAPHY.labelSm,
                              { fontSize: 10, color: active ? colors.onAccent : colors.muted },
                            ]}
                            numberOfLines={1}
                          >
                            {customDays[idx]}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                    SWAP {DAY_LABELS[activeDayIdx].toUpperCase()} FOCUS
                  </Text>
                  <View style={styles.chipRow}>
                    {FOCUS_OPTIONS.map((fo) => (
                      <GlassPill
                        key={fo}
                        label={fo}
                        active={customDays[activeDayIdx] === fo}
                        onPress={() => {
                          const next = [...customDays];
                          next[activeDayIdx] = fo;
                          setCustomDays(next);
                        }}
                      />
                    ))}
                  </View>
                  <GlassButton
                    label={`Save ${EXISTING_SPLITS[splitIdx].name} (${DAY_LABELS[activeDayIdx]}) to Routines`}
                    variant="secondary"
                    onPress={async () => {
                      const focus = customDays[activeDayIdx];
                      const rtName = `${EXISTING_SPLITS[splitIdx].name} · ${DAY_LABELS[activeDayIdx]} (${focus})`;
                      await saveRoutine(
                        rtName,
                        selectedMuscles,
                        suggested.map((e) => e.id),
                        activeDayIdx
                      );
                      setSavedNotice(`Saved "${rtName}" to Routines!`);
                      setTimeout(() => setSavedNotice(null), 2500);
                    }}
                  />
                  {savedNotice && (
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent, textAlign: 'center' }]}>
                      {savedNotice}
                    </Text>
                  )}
                </GlassCard>
              )}

              {plannerTab === 'new' && (
                <GlassCard style={{ padding: cardPadding, gap: 12 }}>
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                    Create Custom Plan
                  </Text>
                  <TextInput
                    value={newPlanName}
                    onChangeText={setNewPlanName}
                    placeholder="Plan name (e.g. Upper Hypertrophy)"
                    placeholderTextColor={colors.muted}
                    style={[
                      TYPOGRAPHY.bodyMd,
                      {
                        color: colors.text,
                        backgroundColor: colors.glassResting,
                        borderColor: colors.softEdge,
                        borderWidth: 1,
                        borderRadius: RADII.md,
                        paddingHorizontal: 12,
                        height: 40,
                      },
                    ]}
                  />
                  <View style={styles.chipRow}>
                    {(['1 Day', 'Weekly', 'Monthly'] as const).map((h) => (
                      <GlassPill
                        key={h}
                        label={h}
                        active={newPlanHorizon === h}
                        onPress={() => setNewPlanHorizon(h)}
                      />
                    ))}
                  </View>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    Selected muscles: {titleLabel} · {newPlanHorizon} cadence
                  </Text>
                  <GlassButton
                    label="Save Plan to Routines"
                    variant="secondary"
                    onPress={async () => {
                      const rtName = newPlanName.trim() || `${titleLabel} (${newPlanHorizon})`;
                      await saveRoutine(
                        rtName,
                        selectedMuscles,
                        suggested.map((e) => e.id)
                      );
                      setNewPlanName('');
                      setSavedNotice(`Saved "${rtName}" to Routines!`);
                      setTimeout(() => setSavedNotice(null), 2500);
                    }}
                  />
                  {savedNotice && (
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent, textAlign: 'center' }]}>
                      {savedNotice}
                    </Text>
                  )}
                </GlassCard>
              )}

              {/* Today's Moves Card */}
              <Rise index={5}>
                <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>
                      Today&apos;s Moves
                    </Text>
                    <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent }]}>
                      {suggested.length} moves
                    </Text>
                  </View>

                  <View style={{ gap: 8 }}>
                    {suggested.map((ex) => (
                      <View
                        key={ex.id}
                        style={[
                          styles.moveRow,
                          {
                            backgroundColor: colors.glassResting,
                            borderColor: colors.softEdge,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          onPress={() => router.push(`/exercise/${ex.id}`)}
                          style={{ flex: 1 }}
                        >
                          <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                            {ex.name}
                          </Text>
                          <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                            {ex.equipment} · {ex.primary}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() =>
                            setSuggested((prev) => prev.filter((item) => item.id !== ex.id))
                          }
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <X size={16} color={colors.muted} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>

                  <GlassButton
                    label="+ Add Exercise"
                    variant="secondary"
                    onPress={() => {
                      setPickerExpandAll(false);
                      setPickerOpen(true);
                    }}
                  />
                </GlassCard>
              </Rise>

              <View style={{ gap: 8 }}>
                <GlassButton
                  label={`Start Workout · ${activePlanMode.label} (${suggested.length} moves)`}
                  icon={<Play size={15} color={colors.onAccent} fill={colors.onAccent} />}
                  onPress={() => {
                    if (suggested.length === 0) return;
                    startLiveSession(`${titleLabel} · ${activePlanMode.label}`, suggested);
                    router.push('/session');
                  }}
                />
                <GlassButton
                  label="Enter Grind Zone"
                  variant="secondary"
                  icon={<Zap size={15} color={colors.accent} />}
                  onPress={() => {
                    if (suggested.length === 0) return;
                    startLiveSession(`${titleLabel} · Grind Zone`, suggested);
                    router.push('/session?grind=1');
                  }}
                />
              </View>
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
                      <View style={styles.rowGap8}>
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

        {/* Add Exercise Picker Modal */}
        <Modal visible={pickerOpen} transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <GlassCard
              variant="elevated"
              style={[
                styles.modalSheet,
                {
                  backgroundColor: '#0D0E11',
                  borderColor: colors.softEdge,
                  maxHeight: pickerExpandAll ? '90%' : '72%',
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <View>
                  <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]}>
                    {pickerExpandAll ? 'All Exercises (488)' : `Add ${titleLabel} Move`}
                  </Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    {pickerExpandAll
                      ? 'Filter by body part or browse full library'
                      : `Filtered to selected: ${titleLabel}`}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setPickerOpen(false)}>
                  <X size={20} color={colors.text} />
                </TouchableOpacity>
              </View>

              <TextInput
                value={pickerQuery}
                onChangeText={setPickerQuery}
                placeholder="Search exercise..."
                placeholderTextColor={colors.muted}
                style={[
                  TYPOGRAPHY.bodyMd,
                  {
                    color: colors.text,
                    backgroundColor: colors.glassResting,
                    borderRadius: RADII.md,
                    paddingHorizontal: 12,
                    height: 40,
                  },
                ]}
              />

              {pickerExpandAll && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ flexGrow: 0 }}
                  contentContainerStyle={{ gap: 6 }}
                >
                  {LIB_MUSCLES.map((m) => (
                    <GlassPill
                      key={m}
                      label={m.charAt(0).toUpperCase() + m.slice(1)}
                      active={pickerMuscleFilter === m}
                      onPress={() => setPickerMuscleFilter(m)}
                    />
                  ))}
                </ScrollView>
              )}

              <ScrollView
                style={{ maxHeight: pickerExpandAll ? 380 : 250 }}
                contentContainerStyle={{ gap: 8 }}
              >
                {pickerResults.slice(0, pickerExpandAll ? 120 : 30).map((ex) => (
                  <TouchableOpacity
                    key={ex.id}
                    onPress={() => {
                      setSuggested((prev) =>
                        prev.some((x) => x.id === ex.id) ? prev : [...prev, ex]
                      );
                      setPickerOpen(false);
                    }}
                    style={[
                      styles.moveRow,
                      { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>{ex.name}</Text>
                      <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                        {ex.primary} · {ex.equipment}
                      </Text>
                    </View>
                    <Plus size={16} color={colors.accent} />
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={{ gap: 8 }}>
                {!pickerExpandAll ? (
                  <GlassButton
                    label="Expand All (488 Exercises)"
                    variant="secondary"
                    onPress={() => setPickerExpandAll(true)}
                  />
                ) : (
                  <GlassButton
                    label="Open Full Library View"
                    variant="secondary"
                    onPress={() => {
                      setPickerOpen(false);
                      setSection('library');
                    }}
                  />
                )}
              </View>
            </GlassCard>
          </View>
        </Modal>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowGap6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topSegment: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  topSegBtn: {
    flex: 1,
    height: 32,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTab: {
    flex: 1,
    height: 34,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayStrip: { flexDirection: 'row', gap: 4 },
  dayPill: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 2,
  },
  moveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalSheet: {
    padding: 18,
    gap: 12,
    borderRadius: RADII.xl,
  },
});
