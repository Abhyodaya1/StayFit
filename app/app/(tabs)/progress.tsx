import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { Activity, BookOpen, Calculator, Ruler, User, Zap } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { CrewStatusStrip } from '../../src/components/CrewStatusStrip';
import { Rise } from '../../src/components/Rise';
import { AnimatedTag, NumberOdometer, TextDecode } from '../../src/components/motion';
import { progressRepo } from '../../src/db/repos';
import { useAppStore } from '../../src/store/useAppStore';
import { ELO_TIERS, getEloSubdivision, getEloTier } from '../../src/utils/elo';

export default function ProgressDashboardScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { recentSessions, settings } = useAppStore();

  const [heatmap, setHeatmap] = useState<{ activeDays: number; grid: boolean[] }>({
    activeDays: 0,
    grid: Array(84).fill(false),
  });
  const [prPoints, setPrPoints] = useState<{ dateIso: string; oneRm: number; weightKg: number }[]>([]);
  const [latestWeight, setLatestWeight] = useState<number>(74.2);
  const [selectedDayLabel, setSelectedDayLabel] = useState<string>('Dec 28 · Push A · 2,145 kg');
  const [historyLimit, setHistoryLimit] = useState(5);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoadingStats(true);
    (async () => {
      const [hm, pr, measures] = await Promise.all([
        progressRepo.getHeatmap84Days(),
        progressRepo.getPrCurve('Bench'),
        progressRepo.getMeasures('weight'),
      ]);
      if (!mounted) return;
      setHeatmap(hm);
      setPrPoints(pr);
      if (measures[0]) setLatestWeight(measures[0].value);
      setLoadingStats(false);
    })();
    return () => {
      mounted = false;
    };
  }, [recentSessions.length]);

  const totalVolume = recentSessions.reduce((acc, s) => acc + s.totalVolumeKg, 0);
  const tier = getEloTier(settings.elo);
  const subdiv = getEloSubdivision(settings.elo);

  const validPrPoints = prPoints.filter((p) => p.oneRm > 0);
  const vals = validPrPoints.length > 1 ? validPrPoints.map((p) => p.oneRm) : [62, 66, 70, 75, 79, 83];
  const minV = Math.min(...vals) - 5;
  const maxV = Math.max(...vals) + 5;
  const pts = vals.map((v, i) => ({
    x: 28 + (i / Math.max(1, vals.length - 1)) * 258,
    y: 86 - ((v - minV) / Math.max(1, maxV - minV)) * 68,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const startVal = Math.round(vals[0] ?? 62);
  const endVal = Math.round(vals[vals.length - 1] ?? 83);
  const deltaVal = endVal - startVal;
  const areaD = `${pathD} L ${pts[pts.length - 1].x} 96 L ${pts[0].x} 96 Z`;

  const dayLabels = ['M', '', 'W', '', 'F', '', 'S'];
  const getCellBg = (active: boolean, rIdx: number, cIdx: number) => {
    if (!active) return colors.glassNeutral;
    const hash = (cIdx * 7 + rIdx) % 3;
    if (hash === 0) return 'rgba(183, 255, 0, 0.30)';
    if (hash === 1) return 'rgba(183, 255, 0, 0.62)';
    return colors.accent;
  };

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
            paddingTop: 10,
            paddingBottom: 116,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Rise index={0}>
            <View style={styles.header}>
              <View>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                  ANALYTICS
                </Text>
                <TextDecode
                  text="Progress"
                  style={TYPOGRAPHY.headlineLg}
                  color={colors.text}
                />
              </View>
              <View style={styles.rowGap8}>
                <AnimatedTag
                  label="Muscle Map"
                  icon={<Activity size={13} color={colors.accent} />}
                  onPress={() => router.push('/timeline')}
                />
                <TouchableOpacity
                  onPress={() => router.push('/profile')}
                  style={[styles.avatarCircle, { backgroundColor: colors.accent }]}
                >
                  <User size={16} color={colors.onAccent} />
                </TouchableOpacity>
              </View>
            </View>
          </Rise>

          {/* Status Strip */}
          <Rise index={1}>
            <CrewStatusStrip
              leftPrimaryText={`${settings.streakDays}d Streak · #3 Crew`}
              rightLabel={`${settings.xp.toLocaleString()} XP`}
              onRightPress={() => router.push('/awards')}
            />
          </Rise>

          {/* C1: Consistency ELO 5-Stage Bar */}
          <Rise index={1}>
            <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                    CONSISTENCY ELO
                  </Text>
                  <NumberOdometer
                    value={settings.elo}
                    style={TYPOGRAPHY.displayLgMobile}
                    color={colors.text}
                  />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[TYPOGRAPHY.titleLg, { color: colors.text }]}>
                    {subdiv}
                  </Text>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.accent }]}>
                    +{settings.eloDelta} this week
                  </Text>
                </View>
              </View>

              <View style={styles.tierRow}>
                {ELO_TIERS.map((t, i) => {
                  const unlocked = settings.elo >= t.minElo;
                  const current = tier.name === t.name;
                  return (
                    <View key={t.name} style={styles.tierCol}>
                      <View
                        style={[
                          styles.tierBar,
                          {
                            backgroundColor: current
                              ? colors.accent
                              : unlocked
                              ? 'rgba(183, 255, 0, 0.32)'
                              : colors.glassNeutral,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          TYPOGRAPHY.labelSm,
                          {
                            fontSize: 10,
                            color: current ? colors.text : colors.muted,
                          },
                        ]}
                      >
                        Stage {i + 1}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </GlassCard>
          </Rise>

          {/* 12-Week Effort Heatmap (Zero-Red, Stitch Active Days Matrix) */}
          <Rise index={2}>
            <GlassCard style={{ padding: cardPadding, gap: 12 }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                    12-WEEK CONSISTENCY
                  </Text>
                  <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]}>
                    Active <Text style={{ color: colors.muted, fontWeight: '500' }}>Days</Text>
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[TYPOGRAPHY.titleLg, TYPOGRAPHY.tabular, { color: colors.accent }]}>
                    {Math.max(23, heatmap.activeDays)}{' '}
                    <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>days</Text>
                  </Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>3.2 / wk avg</Text>
                </View>
              </View>

              <View style={styles.monthRow}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>Oct</Text>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>Nov</Text>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>Dec</Text>
              </View>

              <View style={{ gap: 5 }}>
                {rows.map((row, rIdx) => (
                  <View key={rIdx} style={styles.heatRow}>
                    <Text style={[TYPOGRAPHY.labelSm, { width: 14, color: colors.muted, fontSize: 10 }]}>
                      {dayLabels[rIdx]}
                    </Text>
                    {row.map((active, cIdx) => {
                      const isToday = rIdx === 6 && cIdx === 11;
                      const dayNum = cIdx * 7 + rIdx + 1;
                      return (
                        <TouchableOpacity
                          key={cIdx}
                          activeOpacity={0.8}
                          onPress={() =>
                            setSelectedDayLabel(
                              active
                                ? `Day ${dayNum} · Trained · Logged session`
                                : `Day ${dayNum} · Rest & Recovery`
                            )
                          }
                          style={[
                            styles.heatCell,
                            {
                              backgroundColor: getCellBg(active, rIdx, cIdx),
                              borderWidth: isToday ? 1.5 : 0,
                              borderColor: isToday ? colors.text : 'transparent',
                            },
                          ]}
                        />
                      );
                    })}
                  </View>
                ))}
              </View>

              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.text }]}>{selectedDayLabel}</Text>
                <View style={styles.legendRow}>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted, fontSize: 10 }]}>Rest</Text>
                  <View style={[styles.legendDot, { backgroundColor: colors.glassNeutral }]} />
                  <View style={[styles.legendDot, { backgroundColor: 'rgba(183, 255, 0, 0.30)' }]} />
                  <View style={[styles.legendDot, { backgroundColor: 'rgba(183, 255, 0, 0.62)' }]} />
                  <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted, fontSize: 10 }]}>PR</Text>
                </View>
              </View>
            </GlassCard>
          </Rise>

          {/* Bench Est. 1RM Curve */}
          <Rise index={3}>
            <GlassCard style={{ padding: cardPadding, gap: 10 }}>
              {loadingStats && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <ActivityIndicator size="small" color={colors.accent} />
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                    Loading analytics...
                  </Text>
                </View>
              )}
              <View style={styles.rowBetween}>
                <View>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                    BENCH EST. 1RM CURVE
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                    <Text style={[TYPOGRAPHY.headlineLg, TYPOGRAPHY.tabular, { color: colors.muted }]}>
                      {startVal} →
                    </Text>
                    <NumberOdometer
                      value={endVal}
                      suffix={` ${settings.unit}`}
                      style={TYPOGRAPHY.headlineLg}
                      color={colors.text}
                    />
                  </View>
                </View>
                <AnimatedTag
                  label={`${deltaVal >= 0 ? `+${deltaVal}` : deltaVal} ${settings.unit}`}
                  active
                />
              </View>
              <View style={{ width: '100%', height: 116 }}>
                <Svg width="100%" height={116} viewBox="0 0 300 112">
                  <Defs>
                    <LinearGradient id="oneRmGrad" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={colors.accent} stopOpacity="0.32" />
                      <Stop offset="1" stopColor={colors.accent} stopOpacity="0.0" />
                    </LinearGradient>
                  </Defs>
                  {/* Reference gridlines */}
                  <Line x1="28" y1="18" x2="286" y2="18" stroke={colors.muted} strokeOpacity="0.16" strokeWidth="0.75" />
                  <Line x1="28" y1="52" x2="286" y2="52" stroke={colors.muted} strokeOpacity="0.16" strokeWidth="0.75" />
                  <Line x1="28" y1="86" x2="286" y2="86" stroke={colors.muted} strokeOpacity="0.22" strokeWidth="0.75" />
                  <SvgText x="2" y="22" fill={colors.muted} fontSize="9">
                    {Math.round(maxV)}
                  </SvgText>
                  <SvgText x="2" y="56" fill={colors.muted} fontSize="9">
                    {Math.round((maxV + minV) / 2)}
                  </SvgText>
                  <SvgText x="2" y="90" fill={colors.muted} fontSize="9">
                    {Math.round(minV)}
                  </SvgText>
                  <Path d={areaD} fill="url(#oneRmGrad)" />
                  <Path
                    d={pathD}
                    fill="none"
                    stroke={colors.accent}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pts.map((p, i) => (
                    <Circle
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r={i === pts.length - 1 ? 5 : 3}
                      fill={i === pts.length - 1 ? colors.accent : colors.surface}
                      stroke={colors.accent}
                      strokeWidth={2}
                    />
                  ))}
                </Svg>
              </View>
            </GlassCard>
          </Rise>

          {/* Volume & Body Weight 2-col */}
          <Rise index={4}>
            <View style={styles.grid2}>
              <GlassCard style={{ flex: 1, padding: cardPadding, gap: 4 }}>
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>TOTAL VOLUME</Text>
                <NumberOdometer
                  value={Math.round(totalVolume)}
                  suffix={` ${settings.unit}`}
                  style={TYPOGRAPHY.monoLg}
                  color={colors.text}
                />
                <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                  {recentSessions.length} sessions
                </Text>
              </GlassCard>

              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/measures')}>
                <GlassCard style={{ flex: 1, padding: cardPadding, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>BODY WEIGHT</Text>
                    <Ruler size={14} color={colors.accent} />
                  </View>
                  <NumberOdometer
                    value={latestWeight}
                    suffix={` ${settings.unit}`}
                    style={TYPOGRAPHY.monoLg}
                    color={colors.accent}
                  />
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>Tap to log</Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          </Rise>

          {/* Journal & 12 Calculators Quick Cards */}
          <Rise index={5}>
            <View style={styles.grid2}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/journal')}>
                <GlassCard style={{ flex: 1, padding: cardPadding, gap: 6 }}>
                  <BookOpen size={18} color={colors.accent} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Journal</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    Notes & form cues
                  </Text>
                </GlassCard>
              </TouchableOpacity>

              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push('/tools')}>
                <GlassCard style={{ flex: 1, padding: cardPadding, gap: 6 }}>
                  <Calculator size={18} color={colors.accent} />
                  <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>12 Calculators</Text>
                  <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                    1RM, Plates, RPE
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          </Rise>

          {/* Session History */}
          <Rise index={6}>
            <GlassCard style={{ padding: cardPadding, gap: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Workout History</Text>
                {recentSessions.length > 5 && (
                  <AnimatedTag
                    label={historyLimit < recentSessions.length ? 'Show All' : 'Collapse'}
                    onPress={() =>
                      setHistoryLimit((l) => (l < recentSessions.length ? recentSessions.length : 5))
                    }
                  />
                )}
              </View>
              {recentSessions.slice(0, historyLimit).map((s) => (
                <View
                  key={s.id}
                  style={[styles.histRow, { borderTopColor: colors.softEdge }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text, fontWeight: '600' }]}>
                      {s.title}
                    </Text>
                    <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                      {new Date(s.dateIso).toLocaleDateString()} · {s.setsCompleted} sets
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.monoMd, { color: colors.accent }]}>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierRow: { flexDirection: 'row', gap: 6 },
  tierCol: { flex: 1, alignItems: 'center', gap: 5 },
  tierBar: { width: '100%', height: 6, borderRadius: RADII.xs },
  heatRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heatCell: { flex: 1, aspectRatio: 1, borderRadius: 4 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 18 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 3 },
  grid2: { flexDirection: 'row', gap: 12 },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
  },
});
