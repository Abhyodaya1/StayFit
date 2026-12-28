import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { progressRepo } from '../src/db/repos';
import { BodyMeasureRow } from '../src/types/models';

const MEASURE_KEYS = [
  'weight', 'neck', 'shoulders', 'chest', 'arm', 'forearm',
  'waist', 'abdomen', 'hips', 'thigh', 'calf', 'bodyfat',
];
const SIDED_KEYS = new Set(['arm', 'forearm', 'thigh', 'calf']);

export default function MeasuresScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const [selectedKey, setSelectedKey] = useState('weight');
  const [val, setVal] = useState(74.2);
  const [leftVal, setLeftVal] = useState(36.2);
  const [rightVal, setRightVal] = useState(36.5);
  const [rows, setRows] = useState<BodyMeasureRow[]>([]);

  const load = async () => {
    const data = await progressRepo.getMeasures(selectedKey);
    setRows(data);
    if (data[0]) {
      setVal(data[0].value);
      if (data[0].leftValue) setLeftVal(data[0].leftValue);
      if (data[0].rightValue) setRightVal(data[0].rightValue);
    }
  };

  useEffect(() => {
    load();
  }, [selectedKey]);

  const isSided = SIDED_KEYS.has(selectedKey);

  const handleSave = async () => {
    await progressRepo.addMeasure(
      selectedKey,
      isSided ? rightVal : val,
      isSided ? leftVal : null,
      isSided ? rightVal : null
    );
    load();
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
                Body Measurements
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                12 metrics · Left/Right supported
              </Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {MEASURE_KEYS.map((k) => (
              <GlassPill
                key={k}
                label={k.charAt(0).toUpperCase() + k.slice(1)}
                active={selectedKey === k}
                onPress={() => setSelectedKey(k)}
              />
            ))}
          </ScrollView>

          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            {isSided ? (
              <>
                <View style={styles.rowBetween}>
                  <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite }]}>Left</Text>
                  <View style={styles.stepper}>
                    <GlassPill label="-" onPress={() => setLeftVal((v) => Math.max(0, Number((v - 0.5).toFixed(1))))} />
                    <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>{leftVal}</Text>
                    <GlassPill label="+" onPress={() => setLeftVal((v) => Number((v + 0.5).toFixed(1)))} />
                  </View>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite }]}>Right</Text>
                  <View style={styles.stepper}>
                    <GlassPill label="-" onPress={() => setRightVal((v) => Math.max(0, Number((v - 0.5).toFixed(1))))} />
                    <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>{rightVal}</Text>
                    <GlassPill label="+" onPress={() => setRightVal((v) => Number((v + 0.5).toFixed(1)))} />
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite, textTransform: 'capitalize' }]}>
                  {selectedKey}
                </Text>
                <View style={styles.stepper}>
                  <GlassPill label="-" onPress={() => setVal((v) => Math.max(0, Number((v - 0.2).toFixed(1))))} />
                  <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>{val}</Text>
                  <GlassPill label="+" onPress={() => setVal((v) => Number((v + 0.2).toFixed(1)))} />
                </View>
              </View>
            )}

            <GlassButton label="Log Measurement" onPress={handleSave} />
          </GlassCard>

          <GlassCard style={{ padding: cardPadding, gap: 8 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>History</Text>
            {rows.map((r) => (
              <View key={r.id} style={styles.histRow}>
                <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                  {new Date(r.dateIso).toLocaleDateString()}
                </Text>
                <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>
                  {r.leftValue !== null ? `L ${r.leftValue} / R ${r.rightValue}` : r.value}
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.glassPill,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutralBorder,
  },
});
