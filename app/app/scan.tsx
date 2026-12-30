import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, Check, Sparkles, X } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { AnimatedTag, TextDecode } from '../src/components/motion';
import { useAppStore } from '../src/store/useAppStore';
import { CREW_IMAGES } from '../src/utils/media';

const ALL_GEAR = ['Barbell', 'Bench', 'Squat Rack', 'Dumbbells', 'Cable', 'Pull-Up Bar', 'Bodyweight'];

export default function EquipmentScanModal() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { setScannedGear } = useAppStore();

  const [scanning, setScanning] = useState(false);
  const [detected, setDetected] = useState<string[]>(['Barbell', 'Bench', 'Squat Rack', 'Dumbbells']);

  const runOfflineScan = () => {
    setScanning(true);
    setTimeout(() => {
      setDetected(['Barbell', 'Bench', 'Squat Rack', 'Dumbbells', 'Cable']);
      setScanning(false);
    }, 350);
  };

  const toggleTag = (tag: string) => {
    setDetected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleConfirm = () => {
    setScannedGear(detected);
    router.replace('/(tabs)/train');
  };

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 14,
            paddingBottom: 40,
            gap: cardGap,
          }}
        >
          <View style={styles.header}>
            <View>
              <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                OFFLINE DEMO CLASSIFIER
              </Text>
              <TextDecode
                text={scanning ? 'Scanning Rack...' : 'Gear Unlocked'}
                triggerKey={scanning ? 1 : detected.length}
                style={TYPOGRAPHY.headlineLg}
                color={colors.text}
              />
            </View>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.closeBtn, { backgroundColor: colors.glassElevated }]}
            >
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <GlassCard variant="elevated" style={{ padding: 12, gap: 12 }}>
            <View style={[styles.previewBox, { borderColor: colors.softEdge }]}>
              <Image source={CREW_IMAGES.scan_rack} style={styles.previewImg} resizeMode="cover" />
              <View style={[styles.scanBadge, { backgroundColor: 'rgba(0,0,0,0.72)' }]}>
                <Camera size={14} color={colors.accent} />
                <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>
                  {scanning ? 'DETECTING GEAR...' : `${detected.length} ITEMS DETECTED`}
                </Text>
              </View>
            </View>

            <GlassButton
              label={scanning ? 'Scanning...' : 'Re-Scan Gym Frame'}
              variant="secondary"
              icon={<Sparkles size={15} color={colors.text} />}
              onPress={runOfflineScan}
            />
          </GlassCard>

          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
              Confirm Available Equipment
            </Text>
            <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
              Tap gear tags to toggle. Train filters exercises to match.
            </Text>
            <View style={styles.chipRow}>
              {ALL_GEAR.map((tag) => (
                <GlassPill
                  key={tag}
                  label={tag}
                  active={detected.includes(tag)}
                  onPress={() => toggleTag(tag)}
                />
              ))}
            </View>
          </GlassCard>

          <GlassButton
            label={`Unlock Exercises (${detected.length} gear)`}
            icon={<Check size={16} color={colors.onAccent} />}
            onPress={handleConfirm}
          />
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBox: {
    width: '100%',
    height: 220,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImg: { width: '100%', height: '100%' },
  scanBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
