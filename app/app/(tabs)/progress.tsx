import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Activity, Award, Ruler } from 'lucide-react-native';
import { COLORS, RADII, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { Rise } from '../../src/components/Rise';
import { progressRepo } from '../../src/db/repos';
import { useAppStore } from '../../src/store/useAppStore';

export default function ProgressDashboardScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { recentSessions, settings } = useAppStore();

  const [heatmap, setHeatmap] = useState<{ activeDays: number; grid: boolean[] }>({
    activeDays: 0,
    grid: Array(84).fill(false),
  });
  const [prPoints, setPrPoints] = useState<{ dateIso: string; oneRm: number; weightKg: number }[]>([]);
  const [latestWeight, setLatestWeight] = useState<number>(74.2);

  useEffect(() => {
    (async () => {
      const [hm, pr, measures] = await Promise.all([
        progressRepo.getHeatmap84Days(),
        progressRepo.getPrCurve('Bench'),
        progressRepo.getMeasures('weight'),
      ]);
      setHeatmap(hm);
      setPrPoints(pr);
      if (measures[0]) setLatestWeight(measures[0].value);
    })();
  }, [recentSessions.length]);

  const totalVolume = recentSessions.reduce((acc, s) => acc + s.totalVolumeKg, 0);

  // Build SVG path for 1RM curve
  const vals = prPoints.length > 1 ? prPoints.map((p) => p.oneRm) : [52, 56, 60, 65, 69, 74];
  const minV = Math.min(...vals) - 5;
  const maxV = Math.max(...vals) + 5;
  const pts = vals.map((v, i) => ({
    x: 10 + (i / Math.max(1, vals.length - 1)) * 280,
    y: 72 - ((v - minV) / Math.max(1, maxV - minV)) * 56,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Chunk 84 days into 7 rows x 12 cols
  const rows: boolean[][] = [];
  for (let r = 0; r < 7; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < 12; c++) {
      row.push(heatmap.grid[c * 7 + r] ?? false);
    }
    rows.push(row);
  }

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
                  ANALYTICS · POSITIVE-ONLY
                </Text>
                <Text style={[TYPOGRAPHY.headlineLg, { color: COLORS.softWhite }]}>
                  Progress
                </Text>
              </View>
              <GlassPill
                label="Muscle Map"
                icon={<Activity size={13} color={COLORS.champagneGold} />}
                onPress={() => router.push('/timeline')}
              />
            </View>
          </Rise>

          {/* 12-Week Effort Heatmap (Zero-Red) */}
          <Rise index={1}>
            <GlassCard style={{ padding: cardPadding, gap: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                  12-Week Effort
                </Text>
                <Text style={[TYPOGRAPHY.monoSm, { color: COLORS.champagneGold }]}>
                  {heatmap.activeDays} active days
                </Text>
              </View>

              <View style={{ gap: 5 }}>
                {rows.map((r, rIdx) => (
                  <View key={rIdx} style={styles.heatRow}>
                    {r.map((active, cIdx) => (
                      <View
                        key={cIdx}
                        style={[
                          styles.heatCell,
                          active ? styles.heatActive : styles.heatIdle,
                        ]}
                      />
                    ))}
                  </View>
                ))}
              </View>

              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Completed days glow gold. Rest days stay calm and neutral.
              </Text>
            </GlassCard>
          </Rise>

          {/* 1RM PR Curve */}
          <Rise index={2}>
            <GlassCard style={{ padding: cardPadding, gap: 8 }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>
                    BENCH EST. 1RM CURVE
                  </Text>
                  <Text style={[TYPOGRAPHY.monoLg, { color: COLORS.softWhite }]}>
                    {Math.round(vals[0])} → {Math.round(vals[vals.length - 1])} {settings.unit}
                  </Text>
                </View>
                <GlassPill
                  label="Medals"
                  icon={<Award size={13} color={COLORS.champagneGold} />}
                  onPress={() => router.push('/awards')}
                />
              </View>

              <Svg width="100%" height={84} viewBox="0 0 300 84">
                <Path
                  d={pathD}
                  fill="none"
                  stroke={COLORS.champagneGold}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {pts.length > 0 && (
                  <>
                    <Circle cx={pts[0].x} cy={pts[0].y} r={3.5} fill={COLORS.champagneGold} />
                    <Circle
                      cx={pts[pts.length - 1].x}
                      cy={pts[pts.length - 1].y}
                      r={4.5}
                      fill={COLORS.champagneGold}
                    />
                  </>
                )}
              </Svg>
            </GlassCard>
          </Rise>

          {/* Volume & Body Weight 2-col */}
          <Rise index={3}>
            <View style={styles.grid2}>
              <GlassCard style={{ flex: 1, padding: cardPadding, gap: 4 }}>
                <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>TOTAL VOLUME</Text>
                <Text style={[TYPOGRAPHY.monoLg, { color: COLORS.softWhite }]}>
                  {totalVolume.toLocaleString()} {settings.unit}
                </Text>
                <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                  {recentSessions.length} sessions
                </Text>
              </GlassCard>

              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/measures')}>
                <GlassCard style={{ flex: 1, padding: cardPadding, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[TYPOGRAPHY.labelSm, { color: COLORS.mutedText }]}>BODY WEIGHT</Text>
                    <Ruler size={14} color={COLORS.champagneGold} />
                  </View>
                  <Text style={[TYPOGRAPHY.monoLg, { color: COLORS.champagneGold }]}>
                    {latestWeight} {settings.unit}
                  </Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>Tap to log</Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          </Rise>

          {/* Session History */}
          <Rise index={4}>
            <GlassCard style={{ padding: cardPadding, gap: 10 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Workout History</Text>
              {recentSessions.slice(0, 8).map((s) => (
                <View key={s.id} style={styles.histRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: COLORS.softWhite, fontWeight: '600' }]}>
                      {s.title}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                      {new Date(s.dateIso).toLocaleDateString()} · {s.setsCompleted} sets
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>
                    {s.totalVolumeKg.toLocaleString()} {settings.unit}
                  </Text>
                </View>
              ))}
            </GlassCard>
          </Rise>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heatRow: { flexDirection: 'row', gap: 5 },
  heatCell: { flex: 1, height: 10, borderRadius: RADII.pill },
  heatActive: { backgroundColor: COLORS.champagneGold },
  heatIdle: { backgroundColor: COLORS.glassBlankNeutral },
  grid2: { flexDirection: 'row', gap: 12 },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutralBorder,
  },
});
