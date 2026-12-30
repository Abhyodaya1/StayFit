import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { AnimatedTag, NumberOdometer, TextDecode } from '../../src/components/motion';

const TOOLS = [
  { id: 'rm', name: '1RM (Epley)', group: 'Strength' },
  { id: 'plate', name: 'Plate Loader', group: 'Strength' },
  { id: 'warmup', name: 'Warmup Ramp', group: 'Strength' },
  { id: 'rpe', name: 'RPE / RIR', group: 'Strength' },
  { id: 'dots', name: 'DOTS Score', group: 'Strength' },
  { id: 'wilks', name: 'Wilks Score', group: 'Strength' },
  { id: 'bmi', name: 'BMI', group: 'Body' },
  { id: 'bf', name: 'Body Fat %', group: 'Body' },
  { id: 'ffmi', name: 'FFMI', group: 'Body' },
  { id: 'cal', name: 'TDEE Calories', group: 'Nutrition' },
  { id: 'protein', name: 'Daily Protein', group: 'Nutrition' },
  { id: 'water', name: 'Hydration', group: 'Nutrition' },
] as const;

export default function ToolsScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();

  const [activeId, setActiveId] = useState<string>('rm');
  const [weight, setWeight] = useState(80);
  const [reps, setReps] = useState(5);
  const [bw, setBw] = useState(74);
  const [heightCm, setHeightCm] = useState(175);

  const renderResult = () => {
    switch (activeId) {
      case 'rm':
        return `${Math.round(weight * (1 + reps / 30))} kg Est. 1RM`;
      case 'plate':
        return `${Math.max(0, (weight - 20) / 2)} kg per side (20 kg bar)`;
      case 'warmup':
        return `40%: ${Math.round(weight * 0.4)} kg × 10  |  60%: ${Math.round(weight * 0.6)} kg × 5  |  80%: ${Math.round(weight * 0.8)} kg × 3`;
      case 'rpe':
        return `RPE 8 = 2 RIR (86% 1RM at 1 rep)`;
      case 'dots':
        return `${Math.round((weight * 500) / (bw * 6.5))} DOTS`;
      case 'wilks':
        return `${Math.round((weight * 520) / (bw * 6.8))} Wilks`;
      case 'bmi':
        return `${(bw / Math.pow(heightCm / 100, 2)).toFixed(1)} BMI`;
      case 'bf':
        return `${(1.2 * (bw / Math.pow(heightCm / 100, 2)) + 0.23 * 28 - 16.2).toFixed(1)}% Est. Body Fat`;
      case 'ffmi':
        return `${((bw * 0.85) / Math.pow(heightCm / 100, 2)).toFixed(1)} FFMI`;
      case 'cal':
        return `${Math.round((10 * bw + 6.25 * heightCm - 5 * 28 + 5) * 1.55)} kcal / day`;
      case 'protein':
        return `${Math.round(bw * 1.8)} g – ${Math.round(bw * 2.2)} g / day`;
      case 'water':
        return `${(bw * 0.035).toFixed(1)} L / day`;
      default:
        return '';
    }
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
                text="12 Calculators"
                style={TYPOGRAPHY.headlineMd}
                color={COLORS.softWhite}
              />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Strength, body &amp; daily targets
              </Text>
            </View>
          </View>

          <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
            <TextDecode
              text={TOOLS.find((t) => t.id === activeId)?.name.toUpperCase() || 'CALCULATOR'}
              triggerKey={activeId}
              style={TYPOGRAPHY.labelSm}
              color={COLORS.champagneGold}
            />
            <Text style={[TYPOGRAPHY.monoLg, { color: COLORS.softWhite }]}>{renderResult()}</Text>

            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.mutedText }]}>Lift Weight (kg)</Text>
              <View style={styles.stepper}>
                <GlassPill label="-" onPress={() => setWeight((w) => Math.max(0, w - 2.5))} />
                <NumberOdometer value={weight} style={TYPOGRAPHY.monoMd} color={COLORS.softWhite} />
                <GlassPill label="+" onPress={() => setWeight((w) => w + 2.5)} />
              </View>
            </View>

            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.mutedText }]}>Reps</Text>
              <View style={styles.stepper}>
                <GlassPill label="-" onPress={() => setReps((r) => Math.max(1, r - 1))} />
                <NumberOdometer value={reps} style={TYPOGRAPHY.monoMd} color={COLORS.softWhite} />
                <GlassPill label="+" onPress={() => setReps((r) => Math.min(30, r + 1))} />
              </View>
            </View>

            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.mutedText }]}>Body Weight (kg)</Text>
              <View style={styles.stepper}>
                <GlassPill label="-" onPress={() => setBw((w) => Math.max(30, w - 1))} />
                <NumberOdometer value={bw} style={TYPOGRAPHY.monoMd} color={COLORS.softWhite} />
                <GlassPill label="+" onPress={() => setBw((w) => w + 1)} />
              </View>
            </View>
          </GlassCard>

          <View style={styles.grid}>
            {TOOLS.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setActiveId(t.id)}
                style={{ width: '48%' }}
              >
                <GlassCard
                  variant={activeId === t.id ? 'elevated' : 'resting'}
                  style={[
                    { padding: 14, gap: 4 },
                    activeId === t.id ? { borderColor: COLORS.champagneGold } : {},
                  ]}
                >
                  <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>{t.group}</Text>
                  <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>{t.name}</Text>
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
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
});
