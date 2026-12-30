import React, { useRef, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, RefreshCw, Share2 } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, useResponsive } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { AccordionGroup, AnimatedTag, NumberOdometer, TextDecode, useInkThemeWipe } from '../src/components/motion';
import { settingsRepo } from '../src/db/repos';
import { useAppStore } from '../src/store/useAppStore';

export default function SettingsScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { settings, updateSetting, resetDemoData } = useAppStore();
  const { triggerInkWipe } = useInkThemeWipe();
  const lightToggleRef = useRef<View | null>(null);
  const [exportPreview, setExportPreview] = useState<string | null>(null);
  const [resetDone, setResetDone] = useState(false);
  const [openGroup, setOpenGroup] = useState<'training' | 'data' | null>('training');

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
              <TextDecode text="Settings" style={TYPOGRAPHY.headlineMd} color={COLORS.softWhite} />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                100% offline SQLite storage
              </Text>
            </View>
          </View>

          <AccordionGroup
            title="Training Defaults"
            summary={`${settings.unit.toUpperCase()} · ${settings.weeklyGoal} days/wk`}
            isOpen={openGroup === 'training'}
            onToggle={() => setOpenGroup((g) => (g === 'training' ? null : 'training'))}
          >
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>Weight Unit</Text>
              <AnimatedTag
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
                <NumberOdometer
                  value={settings.weeklyGoal}
                  suffix=" days"
                  style={TYPOGRAPHY.monoMd}
                  color={COLORS.champagneGold}
                />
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
              <View ref={lightToggleRef} collapsable={false}>
                <AnimatedTag
                  label={settings.lightSession ? 'ON' : 'OFF'}
                  active={settings.lightSession}
                  onPress={() =>
                    triggerInkWipe(
                      lightToggleRef,
                      settings.lightSession ? COLORS.bg : COLORS.accent,
                      () => updateSetting('lightSession', !settings.lightSession)
                    )
                  }
                />
              </View>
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
          </AccordionGroup>

          <AccordionGroup
            title="Data & Backup"
            summary="Offline SQLite export & demo reset"
            isOpen={openGroup === 'data'}
            onToggle={() => setOpenGroup((g) => (g === 'data' ? null : 'data'))}
          >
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
          </AccordionGroup>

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
});
