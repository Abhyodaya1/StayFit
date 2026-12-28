import React, { useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, RefreshCw, Share2 } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { settingsRepo } from '../src/db/repos';
import { useAppStore } from '../src/store/useAppStore';

export default function SettingsScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { settings, updateSetting, resetDemoData } = useAppStore();
  const [exportPreview, setExportPreview] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);

  const handlePreviewExport = async () => {
    const json = await settingsRepo.exportJson();
    setExportPreview(json.slice(0, 700) + (json.length > 700 ? '\n...' : ''));
    Share.share({ message: json, title: 'Crew GymMane Offline Backup' }).catch(() => {});
  };

  const handleReset = async () => {
    await resetDemoData();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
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
              <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>Settings</Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                100% offline SQLite storage
              </Text>
            </View>
          </View>

          <GlassCard style={{ padding: cardPadding, gap: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Weight Unit</Text>
              <GlassPill
                label={settings.unit.toUpperCase()}
                active
                onPress={() => updateSetting('unit', settings.unit === 'kg' ? 'lb' : 'kg')}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Weekly Goal</Text>
              <View style={styles.stepper}>
                <GlassPill
                  label="-"
                  onPress={() => updateSetting('weeklyGoal', Math.max(1, settings.weeklyGoal - 1))}
                />
                <Text style={[TYPOGRAPHY.monoMd, { color: COLORS.champagneGold }]}>
                  {settings.weeklyGoal} days
                </Text>
                <GlassPill
                  label="+"
                  onPress={() => updateSetting('weeklyGoal', Math.min(7, settings.weeklyGoal + 1))}
                />
              </View>
            </View>

            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                Light / Deload Mode
              </Text>
              <GlassPill
                label={settings.lightSession ? 'ON' : 'OFF'}
                active={settings.lightSession}
                onPress={() => updateSetting('lightSession', !settings.lightSession)}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                Rest Screen Flash
              </Text>
              <GlassPill
                label={settings.screenFlash ? 'ON' : 'OFF'}
                active={settings.screenFlash}
                onPress={() => updateSetting('screenFlash', !settings.screenFlash)}
              />
            </View>
          </GlassCard>

          <GlassButton
            label="Export JSON / CSV Backup"
            icon={<Share2 size={16} color={COLORS.abyssalTeal} />}
            onPress={handlePreviewExport}
          />

          <GlassButton
            label={resetDone ? 'Demo Data Reset ✓' : 'Reset Demo Data'}
            variant="secondary"
            icon={<RefreshCw size={16} color={COLORS.champagneGold} />}
            onPress={handleReset}
          />

          {exportPreview && (
            <GlassCard variant="neutral" style={{ padding: 12 }}>
              <Text style={[TYPOGRAPHY.monoSm, { color: COLORS.mutedText }]}>{exportPreview}</Text>
            </GlassCard>
          )}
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
});
