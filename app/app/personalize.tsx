import React, { useState } from 'react';
import {
  Platform,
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
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Palette,
  RotateCcw,
} from 'lucide-react-native';
import {
  getContrastText,
  RADII,
  resolveFontFamily,
  THEME_PRESETS,
  TYPOGRAPHY,
  useResponsive,
  useThemeColors,
} from '../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../src/components/glass';
import { useAppStore } from '../src/store/useAppStore';
import { AppearancePrefs, FontChoice, TodayBlockId } from '../src/types/models';

const FONTS: { id: FontChoice; sample: string; role: string }[] = [
  { id: 'Space Grotesk', sample: 'Aa 123', role: 'Geometric Display' },
  { id: 'Inter', sample: 'Aa 123', role: 'Clean UI Sans' },
  { id: 'JetBrains Mono', sample: '01:15', role: 'Tabular Mono' },
  { id: 'Plus Jakarta Sans', sample: 'Aa 123', role: 'Modern Rounded' },
  { id: 'DM Sans', sample: 'Aa 123', role: 'Editorial Sans' },
];

const BLOCK_LABELS: Record<TodayBlockId, string> = {
  elo_pill: 'ELO & Rank Pill',
  readiness_pill: 'Energy Mode (Protect / Maintain / Progress)',
  session_hero: 'Next Session Hero Card',
  crew_strip: 'Friend Crew Strip',
  music_strip: 'Crew Jams Mini-Player',
};

const ACCENT_SWATCHES = [
  '#FCE554',
  '#E4DCAD',
  '#EEEEEE',
  '#34D399',
  '#60A5FA',
  '#F472B6',
  '#A78BFA',
  '#FB923C',
];
const TEXT_SWATCHES = ['#F7F9FB', '#EEEEEE', '#E4DCAD', '#D1D5DB', '#A7F3D0', '#FDE68A'];
const BG_SWATCHES = ['#000000', '#062121', '#0B0C10', '#111315', '#141118', '#0D1512'];

function ColorPickerRow({
  label,
  value,
  swatches,
  onChange,
  colors,
}: {
  label: string;
  value: string;
  swatches: string[];
  onChange: (hex: string) => void;
  colors: ReturnType<typeof useThemeColors>;
}) {
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.colorHeaderRow}>
        <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>{label}</Text>
        <View style={styles.pickerControls}>
          {Platform.OS === 'web' && (
            <input
              type="color"
              value={/^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#FCE554'}
              onChange={(e: any) => onChange(e.target.value.toUpperCase())}
              style={{
                width: 32,
                height: 28,
                border: 'none',
                borderRadius: 8,
                backgroundColor: 'transparent',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          )}
          <TextInput
            value={value}
            onChangeText={onChange}
            placeholder="#FCE554"
            placeholderTextColor={colors.muted}
            style={[
              TYPOGRAPHY.monoSm,
              styles.hexInputCompact,
              { color: colors.text, borderColor: colors.softEdge },
            ]}
          />
        </View>
      </View>

      <View style={styles.swatchRow}>
        {swatches.map((hex) => (
          <TouchableOpacity
            key={hex}
            onPress={() => onChange(hex)}
            style={[
              styles.swatch,
              {
                backgroundColor: hex,
                borderColor:
                  value.toUpperCase() === hex.toUpperCase() ? '#FFFFFF' : colors.softEdge,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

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
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const handleReset = async () => {
    await resetAppearance();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const previewOnAccent = getContrastText(draft?.accentColor || colors.accent || '#FCE554');

  const renderFontSelector = (
    title: string,
    selected: FontChoice,
    onSelect: (f: FontChoice) => void,
    boldSample = false
  ) => (
    <View style={{ gap: 8 }}>
      <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>{title}</Text>
      <View style={styles.fontGrid}>
        {FONTS.map((f) => {
          const active = selected === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              activeOpacity={0.85}
              onPress={() => onSelect(f.id)}
              style={[
                styles.fontCard,
                {
                  backgroundColor: active ? draft.accentColor : colors.glassResting,
                  borderColor: active ? draft.accentColor : colors.softEdge,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: resolveFontFamily(f.id, boldSample),
                  fontSize: 16,
                  color: active ? previewOnAccent : draft.textColor,
                }}
              >
                {f.sample}
              </Text>
              <Text
                style={[
                  TYPOGRAPHY.labelSm,
                  {
                    fontFamily: resolveFontFamily(f.id, false),
                    color: active ? previewOnAccent : colors.text,
                  },
                ]}
              >
                {f.id}
              </Text>
              <Text
                style={[
                  TYPOGRAPHY.bodySm,
                  {
                    fontSize: 10,
                    color: active ? previewOnAccent : colors.muted,
                    opacity: active ? 0.85 : 1,
                  },
                ]}
              >
                {f.role}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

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
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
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
            <Text
              style={{
                fontFamily: resolveFontFamily(draft.bodyFont, false),
                fontSize: 11,
                letterSpacing: 0.6,
                color: draft.textColor,
                opacity: 0.65,
              }}
            >
              LIVE PREVIEW · {draft.headingFont.toUpperCase()} / {draft.bodyFont.toUpperCase()}
            </Text>
            <Text
              style={{
                fontFamily: resolveFontFamily(draft.headingFont, true),
                fontSize: 22,
                color: draft.textColor,
              }}
            >
              Push A · Upper Strength
            </Text>
            <Text
              style={{
                fontFamily: resolveFontFamily(draft.numericFont, true),
                fontSize: 18,
                color: draft.accentColor,
              }}
            >
              1,240 ELO · 83.0 kg × 5
            </Text>
            <Text
              style={{
                fontFamily: resolveFontFamily(draft.bodyFont, false),
                fontSize: 13,
                color: draft.textColor,
                opacity: 0.8,
              }}
            >
              Body typography preview with your custom palette & contrast.
            </Text>
            <View style={[styles.previewBtn, { backgroundColor: draft.accentColor }]}>
              <Text style={[TYPOGRAPHY.labelMd, { color: previewOnAccent }]}>
                Start Workout (Auto-Contrast)
              </Text>
            </View>
          </View>

          {/* Full Color Palette & Interactive Color Picker */}
          <GlassCard style={{ padding: cardPadding, gap: 14 }}>
            <View style={styles.rowGap8}>
              <Palette size={17} color={colors.accent} />
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                Full Color Palette & Picker
              </Text>
            </View>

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

            <ColorPickerRow
              label="ACCENT / CTA COLOR"
              value={draft.accentColor}
              swatches={ACCENT_SWATCHES}
              onChange={(hex) => setDraft((d) => ({ ...d, accentColor: hex, preset: 'Custom' }))}
              colors={colors}
            />

            <ColorPickerRow
              label="FONT / TEXT COLOR"
              value={draft.textColor}
              swatches={TEXT_SWATCHES}
              onChange={(hex) => setDraft((d) => ({ ...d, textColor: hex, preset: 'Custom' }))}
              colors={colors}
            />

            <ColorPickerRow
              label="CANVAS BACKGROUND COLOR"
              value={draft.bgColor}
              swatches={BG_SWATCHES}
              onChange={(hex) => setDraft((d) => ({ ...d, bgColor: hex, preset: 'Custom' }))}
              colors={colors}
            />
          </GlassCard>

          {/* All Font Types Selector */}
          <GlassCard style={{ padding: cardPadding, gap: 16 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
              Typography (All Available Fonts)
            </Text>
            {renderFontSelector(
              'HEADING FONT',
              draft.headingFont,
              (f) => setDraft((d) => ({ ...d, headingFont: f })),
              true
            )}
            {renderFontSelector(
              'BODY / UI FONT',
              draft.bodyFont,
              (f) => setDraft((d) => ({ ...d, bodyFont: f })),
              false
            )}
            {renderFontSelector(
              'NUMERIC / STATS FONT',
              draft.numericFont,
              (f) => setDraft((d) => ({ ...d, numericFont: f })),
              true
            )}
          </GlassCard>

          {/* Modular Today Layout Builder (See / Hide) */}
          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
              Today Visibility & Order
            </Text>
            <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
              Choose what you want to see or hide on your Home screen.
            </Text>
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
                  <TouchableOpacity
                    onPress={() => toggleBlockHidden(block.id)}
                    style={styles.miniAction}
                  >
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
              Grind Zone & Navigation Tabs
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

          <View style={{ gap: 10 }}>
            <GlassButton label="Apply Appearance" onPress={handleSave} />
            <GlassButton label="Reset to Default" variant="secondary" onPress={handleReset} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
    gap: 8,
  },
  previewBtn: {
    height: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hexInputCompact: {
    width: 88,
    height: 32,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: RADII.pill,
    borderWidth: 2,
  },
  fontGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fontCard: {
    width: '48%',
    padding: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 2,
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
