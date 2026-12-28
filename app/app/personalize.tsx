import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react-native';
import {
  getContrastText,
  RADII,
  THEME_PRESETS,
  TYPOGRAPHY,
  useResponsive,
  useThemeColors,
} from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { useAppStore } from '../src/store/useAppStore';
import { AppearancePrefs, FontChoice, TodayBlockId } from '../src/types/models';

const FONTS: FontChoice[] = [
  'Inter',
  'Space Grotesk',
  'Plus Jakarta Sans',
  'JetBrains Mono',
  'DM Sans',
];

const BLOCK_LABELS: Record<TodayBlockId, string> = {
  elo_pill: 'ELO & Rank Pill',
  readiness_pill: 'Energy Mode (Protect / Maintain / Progress)',
  session_hero: 'Next Session Hero Card',
  crew_strip: 'Friend Crew Strip',
  music_strip: 'Crew Jams Mini-Player',
};

const ACCENT_SWATCHES = ['#FCE554', '#E4DCAD', '#EEEEEE', '#34D399', '#60A5FA', '#F472B6'];
const BG_SWATCHES = ['#000000', '#062121', '#0B0C10', '#111315'];

export default function PersonalizeStudioScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { appearance, saveAppearance, resetAppearance } = useAppStore();

  const [draft, setDraft] = useState<AppearancePrefs>(appearance);

  const applyPreset = (key: keyof typeof THEME_PRESETS) => {
    const p = THEME_PRESETS[key];
    setDraft((d) => ({
      ...d,
      preset: p.name as AppearancePrefs['preset'],
      bgColor: p.bg,
      textColor: p.text,
      accentColor: p.accent,
    }));
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.todayBlocks.length) return;
    const copy = [...draft.todayBlocks];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setDraft((d) => ({ ...d, todayBlocks: copy }));
  };

  const toggleBlockHidden = (id: TodayBlockId) => {
    setDraft((d) => ({
      ...d,
      todayBlocks: d.todayBlocks.map((b) =>
        b.id === id ? { ...b, visible: !b.visible } : b
      ),
    }));
  };

  const handleSave = async () => {
    await saveAppearance(draft);
    router.back();
  };

  const handleReset = async () => {
    await resetAppearance();
    router.back();
  };

  const previewOnAccent = getContrastText(draft?.accentColor || colors.accent || '#FCE554');

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 40,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.iconBtn, { backgroundColor: colors.glassElevated }]}
            >
              <ArrowLeft size={18} color={colors.text} />
            </TouchableOpacity>
            <Text style={[TYPOGRAPHY.headlineMd, { color: colors.text }]}>
              Appearance Studio
            </Text>
            <TouchableOpacity
              onPress={handleReset}
              style={[styles.iconBtn, { backgroundColor: colors.glassElevated }]}
            >
              <RotateCcw size={17} color={colors.accent} />
            </TouchableOpacity>
          </View>

          {/* Live Preview Card */}
          <View
            style={[
              styles.previewCard,
              {
                backgroundColor: draft.bgColor,
                borderColor: colors.softEdge,
              },
            ]}
          >
            <Text style={[TYPOGRAPHY.labelSm, { color: draft.textColor, opacity: 0.65 }]}>
              LIVE PREVIEW · {draft.headingFont.toUpperCase()} / {draft.numericFont.toUpperCase()}
            </Text>
            <Text style={[TYPOGRAPHY.headlineMd, { color: draft.textColor }]}>
              1,240 ELO · Momentum II
            </Text>
            <View
              style={[
                styles.previewBtn,
                { backgroundColor: draft.accentColor },
              ]}
            >
              <Text style={[TYPOGRAPHY.labelMd, { color: previewOnAccent }]}>
                Start Workout (Auto-Contrast)
              </Text>
            </View>
          </View>

          {/* Color Presets & Custom Picker */}
          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Color Palette</Text>
            <View style={styles.chipRow}>
              {(Object.keys(THEME_PRESETS) as (keyof typeof THEME_PRESETS)[]).map((k) => (
                <GlassPill
                  key={k}
                  label={THEME_PRESETS[k].name}
                  active={draft.preset === THEME_PRESETS[k].name}
                  onPress={() => applyPreset(k)}
                />
              ))}
            </View>

            <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>ACCENT COLOR</Text>
            <View style={styles.swatchRow}>
              {ACCENT_SWATCHES.map((hex) => (
                <TouchableOpacity
                  key={hex}
                  onPress={() => setDraft((d) => ({ ...d, accentColor: hex, preset: 'Custom' }))}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: hex,
                      borderColor: draft.accentColor === hex ? '#FFFFFF' : 'transparent',
                    },
                  ]}
                />
              ))}
            </View>

            <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>CANVAS BACKGROUND</Text>
            <View style={styles.swatchRow}>
              {BG_SWATCHES.map((hex) => (
                <TouchableOpacity
                  key={hex}
                  onPress={() => setDraft((d) => ({ ...d, bgColor: hex, preset: 'Custom' }))}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: hex,
                      borderColor: draft.bgColor === hex ? draft.accentColor : colors.softEdge,
                    },
                  ]}
                />
              ))}
            </View>

            <View style={styles.rowGap8}>
              <TextInput
                value={draft.accentColor}
                onChangeText={(v) => setDraft((d) => ({ ...d, accentColor: v, preset: 'Custom' }))}
                placeholder="#FCE554"
                placeholderTextColor={colors.muted}
                style={[styles.hexInput, { color: colors.text, borderColor: colors.softEdge }]}
              />
              <TextInput
                value={draft.bgColor}
                onChangeText={(v) => setDraft((d) => ({ ...d, bgColor: v, preset: 'Custom' }))}
                placeholder="#000000"
                placeholderTextColor={colors.muted}
                style={[styles.hexInput, { color: colors.text, borderColor: colors.softEdge }]}
              />
            </View>
          </GlassCard>

          {/* Typography Selector */}
          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Typography</Text>
            <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>HEADING FONT</Text>
            <View style={styles.chipRow}>
              {FONTS.map((f) => (
                <GlassPill
                  key={f}
                  label={f}
                  active={draft.headingFont === f}
                  onPress={() => setDraft((d) => ({ ...d, headingFont: f }))}
                />
              ))}
            </View>
            <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>NUMERIC FONT</Text>
            <View style={styles.chipRow}>
              {FONTS.map((f) => (
                <GlassPill
                  key={f}
                  label={f}
                  active={draft.numericFont === f}
                  onPress={() => setDraft((d) => ({ ...d, numericFont: f }))}
                />
              ))}
            </View>
          </GlassCard>

          {/* Modular Today Layout Builder */}
          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>Today Layout Builder</Text>
            {draft.todayBlocks.map((block, idx) => {
              const hidden = !block.visible;
              return (
                <View
                  key={block.id}
                  style={[
                    styles.blockRow,
                    { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.bodyMd,
                      { flex: 1, color: hidden ? colors.muted : colors.text },
                    ]}
                  >
                    {BLOCK_LABELS[block.id] || block.label}
                  </Text>
                  <TouchableOpacity onPress={() => moveBlock(idx, -1)} style={styles.miniAction}>
                    <ArrowUp size={15} color={colors.muted} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => moveBlock(idx, 1)} style={styles.miniAction}>
                    <ArrowDown size={15} color={colors.muted} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => toggleBlockHidden(block.id)} style={styles.miniAction}>
                    {hidden ? (
                      <EyeOff size={15} color={colors.muted} />
                    ) : (
                      <Eye size={15} color={colors.accent} />
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </GlassCard>

          {/* Grind Zone & Optional Tabs */}
          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
              Grind Zone & Navigation
            </Text>
            <View style={styles.chipRow}>
              <GlassPill
                label={draft.grindShowMusicPill ? 'Grind Music: ON' : 'Grind Music: OFF'}
                active={draft.grindShowMusicPill}
                onPress={() =>
                  setDraft((d) => ({ ...d, grindShowMusicPill: !d.grindShowMusicPill }))
                }
              />
              <GlassPill
                label={draft.grindShowAnimation ? 'Grind Art: ON' : 'Grind Art: OFF'}
                active={draft.grindShowAnimation}
                onPress={() =>
                  setDraft((d) => ({ ...d, grindShowAnimation: !d.grindShowAnimation }))
                }
              />
              <GlassPill
                label={draft.grindShowTimerBar ? 'Grind Timer: ON' : 'Grind Timer: OFF'}
                active={draft.grindShowTimerBar}
                onPress={() =>
                  setDraft((d) => ({ ...d, grindShowTimerBar: !d.grindShowTimerBar }))
                }
              />
              <GlassPill
                label={draft.hidePulseTab ? 'Pulse Tab: Hidden' : 'Pulse Tab: Visible'}
                active={!draft.hidePulseTab}
                onPress={() => setDraft((d) => ({ ...d, hidePulseTab: !d.hidePulseTab }))}
              />
              <GlassPill
                label={draft.hideProgressTab ? 'Progress Tab: Hidden' : 'Progress Tab: Visible'}
                active={!draft.hideProgressTab}
                onPress={() => setDraft((d) => ({ ...d, hideProgressTab: !d.hideProgressTab }))}
              />
            </View>
          </GlassCard>

          <GlassButton label="Apply Appearance" onPress={handleSave} />
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  previewBtn: {
    height: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatchRow: { flexDirection: 'row', gap: 10 },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: RADII.pill,
    borderWidth: 2,
  },
  rowGap8: { flexDirection: 'row', gap: 8 },
  hexInput: {
    flex: 1,
    height: 38,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 6,
  },
  miniAction: { padding: 4 },
});
