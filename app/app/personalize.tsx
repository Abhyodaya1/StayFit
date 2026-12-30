import React, { useRef, useState } from 'react';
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
  Flame,
  Lock,
  Palette,
  RotateCcw,
  Undo2,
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
import { DieCutSticker } from '../src/components/Stickers';
import { AccordionGroup, DragLiftCard, TextDecode, useInkThemeWipe } from '../src/components/motion';
import { useAppStore } from '../src/store/useAppStore';
import { DEFAULT_APPEARANCE } from '../src/db/repos';
import { AppearancePrefs, FontChoice, TodayBlockId } from '../src/types/models';

const FONTS: { id: FontChoice; sample: string; role: string }[] = [
  { id: 'Space Grotesk', sample: 'Aa 123', role: 'Geometric Display' },
  { id: 'Inter', sample: 'Aa 123', role: 'Clean UI Sans' },
  { id: 'JetBrains Mono', sample: '01:15', role: 'Tabular Mono' },
  { id: 'Plus Jakarta Sans', sample: 'Aa 123', role: 'Modern Rounded' },
  { id: 'DM Sans', sample: 'Aa 123', role: 'Editorial Sans' },
  { id: 'Poppins', sample: 'Aa 123', role: 'Bold Geometric' },
  { id: 'Nunito', sample: 'Aa 123', role: 'Soft Rounded' },
  { id: 'Rubik', sample: 'Aa 123', role: 'Athletic Sans' },
  { id: 'Oswald', sample: 'Aa 123', role: 'Condensed Strong' },
  { id: 'Russo One', sample: 'Aa 123', role: 'Heavy Display' },
];

const BLOCK_LABELS: Record<TodayBlockId, string> = {
  elo_pill: 'ELO & Rank Pill',
  readiness_pill: 'Energy Mode (Protect / Maintain / Progress)',
  session_hero: 'Next Session Hero Card',
  crew_strip: 'Friend Crew Strip',
  music_strip: 'Crew Jams Mini-Player',
};

const LIME_SWATCHES = ['#B7FF00', '#C8F542', '#FCE554', '#4ADE80', '#A3E635', '#34D399'];
const ORCHID_SWATCHES = ['#E86BE0', '#F472B6', '#C084FC', '#FB7185', '#E879F9', '#D946EF'];
const LAVENDER_SWATCHES = ['#D9C8FF', '#C4B5FD', '#A5B4FC', '#E9D5FF', '#BAE6FD', '#DDD6FE'];
const DEEP_PURPLE_SWATCHES = ['#2A0750', '#1E1B4B', '#3B0764', '#0F172A', '#18181B', '#000000'];
const TEXT_SWATCHES = ['#F7F9FB', '#EEEEEE', '#E4DCAD', '#D1D5DB', '#A7F3D0', '#FDE68A'];
const BG_SWATCHES = ['#000000', '#062121', '#0B0C10', '#111315', '#141118', '#0D1512'];

type ColorTileKey = 'limeColor' | 'orchidColor' | 'lavenderColor' | 'deepPurpleColor' | 'bgColor' | 'textColor';

const COLOR_TILES: {
  key: ColorTileKey;
  label: string;
  role: string;
  swatches: string[];
}[] = [
  { key: 'limeColor', label: 'Lime', role: 'Focus · XP · CTA', swatches: LIME_SWATCHES },
  { key: 'orchidColor', label: 'Orchid', role: 'Streaks · Cheer', swatches: ORCHID_SWATCHES },
  { key: 'lavenderColor', label: 'Lavender', role: 'Stats · Secondary', swatches: LAVENDER_SWATCHES },
  { key: 'deepPurpleColor', label: 'Deep Purple', role: 'Text on Brights', swatches: DEEP_PURPLE_SWATCHES },
];

export default function PersonalizeStudioScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { appearance, saveAppearance, resetAppearance } = useAppStore();
  const { triggerInkWipe } = useInkThemeWipe();
  const presetRefs = useRef<Record<string, View | null>>({});
  const resetBtnRef = useRef<View | null>(null);

  const [draft, setDraft] = useState<AppearancePrefs>({ ...DEFAULT_APPEARANCE, ...appearance });
  const [undoStack, setUndoStack] = useState<AppearancePrefs[]>([]);
  const [activeTile, setActiveTile] = useState<ColorTileKey | null>('limeColor');
  const [openSection, setOpenSection] = useState<'theme' | 'typography' | 'layout' | 'toggles' | null>('theme');
  const [openFontRole, setOpenFontRole] = useState<'heading' | 'body' | 'numeric' | null>('heading');

  const updateDraft = (updater: (prev: AppearancePrefs) => AppearancePrefs) => {
    setDraft((prev) => {
      setUndoStack((s) => [...s.slice(-9), prev]);
      return updater(prev);
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setDraft(prev);
  };

  const applyPreset = (key: keyof typeof THEME_PRESETS) => {
    const p = THEME_PRESETS[key];
    const refObj = { current: presetRefs.current[key] || null };
    triggerInkWipe(refObj, p.accentColor, () => {
      updateDraft((d) => ({
        ...d,
        preset: key as AppearancePrefs['preset'],
        bgColor: p.bgColor,
        textColor: p.textColor,
        accentColor: p.accentColor,
        limeColor: p.accentColor,
        orchidColor: DEFAULT_APPEARANCE.orchidColor,
        lavenderColor: DEFAULT_APPEARANCE.lavenderColor,
        deepPurpleColor: DEFAULT_APPEARANCE.deepPurpleColor,
      }));
    });
  };

  const reorderBlock = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    updateDraft((d) => {
      const copy = [...d.todayBlocks];
      const [item] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, item);
      return { ...d, todayBlocks: copy };
    });
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.todayBlocks.length) return;
    updateDraft((d) => {
      const copy = [...d.todayBlocks];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return { ...d, todayBlocks: copy };
    });
  };

  const toggleBlockVisible = (id: TodayBlockId) => {
    updateDraft((d) => ({
      ...d,
      todayBlocks: d.todayBlocks.map((b) =>
        b.id === id ? { ...b, visible: !b.visible } : b
      ),
    }));
  };

  const handleSave = async () => {
    await saveAppearance({ ...draft, accentColor: draft.limeColor });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const handleReset = async () => {
    triggerInkWipe(resetBtnRef, DEFAULT_APPEARANCE.bgColor, async () => {
      await resetAppearance();
      setDraft(DEFAULT_APPEARANCE);
      setUndoStack([]);
    });
  };

  const previewOnLime = getContrastText(draft.limeColor);
  const previewOnOrchid = getContrastText(draft.orchidColor);

  const activeTileMeta =
    COLOR_TILES.find((t) => t.key === activeTile) ||
    (activeTile === 'bgColor'
      ? { key: 'bgColor' as const, label: 'Background', role: 'Canvas Base', swatches: BG_SWATCHES }
      : activeTile === 'textColor'
      ? { key: 'textColor' as const, label: 'Text Color', role: 'Primary Copy', swatches: TEXT_SWATCHES }
      : null);

  const renderFontSelector = (
    title: string,
    selected: FontChoice,
    onSelect: (f: FontChoice) => void,
    boldSample = false,
    tabular = false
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
                  backgroundColor: active ? draft.limeColor : colors.glassNeutral,
                  borderColor: active ? draft.limeColor : colors.softEdge,
                },
              ]}
            >
              <Text
                style={[
                  tabular ? TYPOGRAPHY.tabular : undefined,
                  {
                    fontFamily: resolveFontFamily(f.id, boldSample),
                    fontSize: 16,
                    color: active ? previewOnLime : draft.textColor,
                  },
                ]}
              >
                {f.sample}
              </Text>
              <Text
                style={[
                  TYPOGRAPHY.labelSm,
                  {
                    fontFamily: resolveFontFamily(f.id, false),
                    color: active ? previewOnLime : colors.text,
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
                    color: active ? previewOnLime : colors.muted,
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
            paddingBottom: 44,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
              style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.softEdge, borderWidth: 1 }]}
            >
              <ArrowLeft size={18} color={colors.text} />
            </TouchableOpacity>
            <TextDecode
              text="Appearance Studio"
              style={TYPOGRAPHY.headlineMd}
              color={colors.text}
            />
            <View style={styles.rowGap8}>
              <TouchableOpacity
                onPress={handleUndo}
                disabled={undoStack.length === 0}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.softEdge,
                    borderWidth: 1,
                    opacity: undoStack.length === 0 ? 0.4 : 1,
                  },
                ]}
              >
                <Undo2 size={17} color={colors.text} />
              </TouchableOpacity>
              <View ref={resetBtnRef} collapsable={false}>
                <TouchableOpacity
                  onPress={handleReset}
                  style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.softEdge, borderWidth: 1 }]}
                >
                  <RotateCcw size={17} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Live Preview at Top: Cards, XP Strip, Button, and Sticker */}
          <View
            style={[
              styles.previewCard,
              {
                backgroundColor: draft.bgColor,
                borderColor: colors.softEdge,
              },
            ]}
          >
            {/* Preview XP Strip */}
            {draft.showXpStrip && (
              <View style={[styles.previewXpStrip, { backgroundColor: colors.surface, borderColor: colors.softEdge }]}>
                <View style={styles.rowGap6}>
                  {draft.showStreak && <Flame size={14} color={draft.orchidColor} />}
                  <Text
                    style={[
                      TYPOGRAPHY.tabular,
                      { fontFamily: resolveFontFamily(draft.numericFont, true), fontSize: 12, color: draft.textColor },
                    ]}
                  >
                    14d · #3 Crew ·{' '}
                    <Text style={{ color: draft.limeColor }}>1,420 XP</Text>
                  </Text>
                </View>
                <View style={[styles.previewMiniPill, { backgroundColor: draft.orchidColor }]}>
                  <Text style={[TYPOGRAPHY.labelSm, { fontSize: 10, color: previewOnOrchid }]}>
                    Cheer
                  </Text>
                </View>
              </View>
            )}

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text
                  style={{
                    fontFamily: resolveFontFamily(draft.headingFont, true),
                    fontSize: 20,
                    color: draft.textColor,
                  }}
                >
                  Push A · Upper
                </Text>
                <Text
                  style={[
                    TYPOGRAPHY.tabular,
                    {
                      fontFamily: resolveFontFamily(draft.numericFont, true),
                      fontSize: 16,
                      color: draft.lavenderColor,
                    },
                  ]}
                >
                  83.0 kg × 5 · 1,240 ELO
                </Text>
                <Text
                  style={{
                    fontFamily: resolveFontFamily(draft.bodyFont, false),
                    fontSize: 12,
                    color: draft.textColor,
                    opacity: 0.78,
                  }}
                >
                  Live palette & type preview.
                </Text>
              </View>
              {draft.showStickers && (
                <DieCutSticker id="lifting-bear" size={72} tiltDeg={-5} />
              )}
            </View>

            <View style={[styles.previewBtn, { backgroundColor: draft.limeColor }]}>
              <Text style={[TYPOGRAPHY.labelMd, { color: previewOnLime }]}>
                Start Workout (Auto-Contrast)
              </Text>
            </View>
          </View>

          {/* 1. Color Theme Accordion (Presets + Palette Tiles) */}
          <AccordionGroup
            title="Color Theme"
            summary={`${draft.preset} · ${draft.limeColor}`}
            isOpen={openSection === 'theme'}
            onToggle={() => setOpenSection((s) => (s === 'theme' ? null : 'theme'))}
            icon={<Palette size={17} color={colors.lime} />}
          >
            <View style={styles.chipRow}>
              {(Object.keys(THEME_PRESETS) as (keyof typeof THEME_PRESETS)[]).map((k) => (
                <View
                  key={k}
                  ref={(el) => {
                    presetRefs.current[k] = el;
                  }}
                  collapsable={false}
                >
                  <GlassPill
                    label={k}
                    active={draft.preset === k}
                    onPress={() => applyPreset(k)}
                  />
                </View>
              ))}
            </View>

            <View style={styles.tileGrid}>
              {COLOR_TILES.map((tile) => {
                const val = draft[tile.key];
                const fg = getContrastText(val);
                const selected = activeTile === tile.key;
                return (
                  <TouchableOpacity
                    key={tile.key}
                    activeOpacity={0.85}
                    onPress={() => setActiveTile(tile.key)}
                    style={[
                      styles.colorTile,
                      {
                        backgroundColor: val,
                        borderColor: selected ? '#FFFFFF' : 'transparent',
                        borderWidth: selected ? 2.5 : 0,
                      },
                    ]}
                  >
                    <Text style={[TYPOGRAPHY.labelMd, { color: fg }]}>{tile.label}</Text>
                    <Text style={[TYPOGRAPHY.bodySm, { fontSize: 10, color: fg, opacity: 0.85 }]}>
                      {tile.role}
                    </Text>
                    <Text style={[TYPOGRAPHY.monoSm, { fontSize: 10, color: fg }]}>{val}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Background & Text Colour Picker Buttons */}
            <View style={styles.rowGap8}>
              <TouchableOpacity
                onPress={() => setActiveTile('bgColor')}
                style={[
                  styles.bgTextBtn,
                  {
                    backgroundColor: draft.bgColor,
                    borderColor: activeTile === 'bgColor' ? colors.lime : colors.softEdge,
                  },
                ]}
              >
                <Text style={[TYPOGRAPHY.labelSm, { color: draft.textColor }]}>
                  Background: {draft.bgColor}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTile('textColor')}
                style={[
                  styles.bgTextBtn,
                  {
                    backgroundColor: colors.glassNeutral,
                    borderColor: activeTile === 'textColor' ? colors.lime : colors.softEdge,
                  },
                ]}
              >
                <Text style={[TYPOGRAPHY.labelSm, { color: draft.textColor }]}>
                  Text: {draft.textColor}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Expanded Palette for Active Tile */}
            {activeTileMeta && (
              <View
                style={[
                  styles.paletteDrawer,
                  { backgroundColor: colors.glassNeutral, borderColor: colors.softEdge },
                ]}
              >
                <View style={styles.colorHeaderRow}>
                  <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                    Editing {activeTileMeta.label}
                  </Text>
                  <View style={styles.pickerControls}>
                    {Platform.OS === 'web' && (
                      <input
                        type="color"
                        value={
                          /^#[0-9A-Fa-f]{6}$/.test(draft[activeTileMeta.key])
                            ? draft[activeTileMeta.key]
                            : '#B7FF00'
                        }
                        onChange={(e: any) => {
                          const hex = e.target.value.toUpperCase();
                          updateDraft((d) => ({
                            ...d,
                            [activeTileMeta.key]: hex,
                            preset: 'Custom',
                          }));
                        }}
                        style={{
                          width: 34,
                          height: 30,
                          border: 'none',
                          borderRadius: 8,
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      />
                    )}
                    <TextInput
                      value={draft[activeTileMeta.key]}
                      onChangeText={(hex) =>
                        updateDraft((d) => ({
                          ...d,
                          [activeTileMeta.key]: hex,
                          preset: 'Custom',
                        }))
                      }
                      placeholder="#B7FF00"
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
                  {activeTileMeta.swatches.map((hex) => (
                    <TouchableOpacity
                      key={hex}
                      onPress={() =>
                        updateDraft((d) => ({
                          ...d,
                          [activeTileMeta.key]: hex,
                          preset: 'Custom',
                        }))
                      }
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: hex,
                          borderColor:
                            draft[activeTileMeta.key].toUpperCase() === hex.toUpperCase()
                              ? '#FFFFFF'
                              : colors.softEdge,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
            )}
          </AccordionGroup>

          {/* 2. Typography / Fonts Accordion (Nested Single-Field Font Groups) */}
          <AccordionGroup
            title="Typography / Fonts"
            summary={`${draft.headingFont} · ${draft.bodyFont} · ${draft.numericFont}`}
            isOpen={openSection === 'typography'}
            onToggle={() => setOpenSection((s) => (s === 'typography' ? null : 'typography'))}
          >
            <AccordionGroup
              title="Heading Font"
              summary={draft.headingFont}
              isOpen={openFontRole === 'heading'}
              onToggle={() => setOpenFontRole((r) => (r === 'heading' ? null : 'heading'))}
            >
              {renderFontSelector(
                'HEADING FONT',
                draft.headingFont,
                (f) => updateDraft((d) => ({ ...d, headingFont: f })),
                true
              )}
            </AccordionGroup>

            <AccordionGroup
              title="Body / UI Font"
              summary={draft.bodyFont}
              isOpen={openFontRole === 'body'}
              onToggle={() => setOpenFontRole((r) => (r === 'body' ? null : 'body'))}
            >
              {renderFontSelector(
                'BODY / UI FONT',
                draft.bodyFont,
                (f) => updateDraft((d) => ({ ...d, bodyFont: f })),
                false
              )}
            </AccordionGroup>

            <AccordionGroup
              title="Numeric / Tabular Font"
              summary={draft.numericFont}
              isOpen={openFontRole === 'numeric'}
              onToggle={() => setOpenFontRole((r) => (r === 'numeric' ? null : 'numeric'))}
            >
              {renderFontSelector(
                'NUMERIC / TABULAR FONT',
                draft.numericFont,
                (f) => updateDraft((d) => ({ ...d, numericFont: f })),
                true,
                true
              )}
            </AccordionGroup>
          </AccordionGroup>

          {/* 3. Today Layout Blocks Accordion */}
          <AccordionGroup
            title="Today Layout Blocks"
            summary={`${draft.todayBlocks.filter((b) => b.visible).length} of ${draft.todayBlocks.length} visible · Drag to reorder`}
            isOpen={openSection === 'layout'}
            onToggle={() => setOpenSection((s) => (s === 'layout' ? null : 'layout'))}
          >

            {draft.todayBlocks.map((block, idx) => {
              const hidden = !block.visible;
              return (
                <DragLiftCard
                  key={block.id}
                  index={idx}
                  itemCount={draft.todayBlocks.length}
                  onReorder={reorderBlock}
                >
                  <View
                    style={[
                      styles.blockRow,
                      { backgroundColor: colors.glassNeutral, borderColor: colors.softEdge },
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
                      onPress={() => toggleBlockVisible(block.id)}
                      style={styles.miniAction}
                    >
                      {hidden ? (
                        <EyeOff size={15} color={colors.muted} />
                      ) : (
                        <Eye size={15} color={colors.lime} />
                      )}
                    </TouchableOpacity>
                  </View>
                </DragLiftCard>
              );
            })}

          </AccordionGroup>

          {/* 4. Motion & Visibility Toggles Accordion */}
          <AccordionGroup
            title="Motion & Visibility"
            summary={`XP ${draft.showXpStrip ? 'ON' : 'OFF'} · Stickers ${draft.showStickers ? 'ON' : 'OFF'}`}
            isOpen={openSection === 'toggles'}
            onToggle={() => setOpenSection((s) => (s === 'toggles' ? null : 'toggles'))}
          >
            <View style={styles.chipRow}>
              <GlassPill
                label={draft.showXpStrip ? 'XP Strip: ON' : 'XP Strip: OFF'}
                active={draft.showXpStrip}
                onPress={() => updateDraft((d) => ({ ...d, showXpStrip: !d.showXpStrip }))}
              />
              <GlassPill
                label={draft.showStreak ? 'Streak: ON' : 'Streak: OFF'}
                active={draft.showStreak}
                tone="orchid"
                onPress={() => updateDraft((d) => ({ ...d, showStreak: !d.showStreak }))}
              />
              <GlassPill
                label={draft.showStickers ? 'Stickers: ON' : 'Stickers: OFF'}
                active={draft.showStickers}
                tone="lavender"
                onPress={() => updateDraft((d) => ({ ...d, showStickers: !d.showStickers }))}
              />
              <GlassPill
                label={draft.showCelebrations ? 'Celebrations: ON' : 'Celebrations: OFF'}
                active={draft.showCelebrations}
                tone="orchid"
                onPress={() => updateDraft((d) => ({ ...d, showCelebrations: !d.showCelebrations }))}
              />
            </View>

            <View style={styles.chipRow}>
              <GlassPill label="Today (Locked)" icon={<Lock size={11} color={colors.muted} />} />
              <GlassPill label="Train (Locked)" icon={<Lock size={11} color={colors.muted} />} />
              <GlassPill
                label={draft.hidePulseTab ? 'Pulse Tab: Hidden' : 'Pulse Tab: Visible'}
                active={!draft.hidePulseTab}
                onPress={() => updateDraft((d) => ({ ...d, hidePulseTab: !d.hidePulseTab }))}
              />
              <GlassPill
                label={draft.hideProgressTab ? 'Progress Tab: Hidden' : 'Progress Tab: Visible'}
                active={!draft.hideProgressTab}
                onPress={() => updateDraft((d) => ({ ...d, hideProgressTab: !d.hideProgressTab }))}
              />
            </View>
          </AccordionGroup>

          {/* Save, Undo, and Readable Reset */}
          <View style={{ gap: 10 }}>
            <GlassButton label="Save Appearance" onPress={handleSave} />
            <View style={styles.rowGap8}>
              <GlassButton
                label="Undo"
                variant="secondary"
                disabled={undoStack.length === 0}
                onPress={handleUndo}
                style={{ flex: 1 }}
              />
              <TouchableOpacity
                onPress={handleReset}
                activeOpacity={0.85}
                style={styles.safeResetBtn}
              >
                <Text style={[TYPOGRAPHY.labelLg, { color: '#F7F9FB' }]}>
                  Reset to Default
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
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
    borderWidth: 0.75,
    padding: 16,
    gap: 10,
  },
  previewXpStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.md,
  },
  previewMiniPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.sm,
  },
  previewBtn: {
    height: 42,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  colorTile: {
    width: '48.5%',
    padding: 12,
    borderRadius: RADII.lg,
    gap: 2,
  },
  bgTextBtn: {
    flex: 1,
    height: 40,
    borderRadius: RADII.md,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  paletteDrawer: {
    padding: 12,
    borderRadius: RADII.lg,
    borderWidth: 0.5,
    gap: 10,
  },
  colorHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hexInputCompact: {
    width: 92,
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
  safeResetBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.md,
    backgroundColor: '#1C1822',
    borderWidth: 0.75,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
