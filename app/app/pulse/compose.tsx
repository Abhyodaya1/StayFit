import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { AnimatedTag, TextDecode } from '../../src/components/motion';
import { useAppStore } from '../../src/store/useAppStore';
import { PulseAudience } from '../../src/types/models';

const TAGS = ['PR', 'Form Check', 'Discipline', "Today's Fuel", 'Session'];
const AUDIENCES: { id: PulseAudience; label: string }[] = [
  { id: 'Everyone', label: 'Everyone' },
  { id: 'Crew', label: 'Crew' },
  { id: 'My Gym', label: 'My Gym' },
  { id: 'Anonymous', label: 'Anonymous' },
];
const MEDIA_OPTIONS = [
  { key: undefined, label: 'Text Only' },
  { key: 'pulse_bench', label: 'Bench Photo' },
  { key: 'pulse_reel', label: 'Gym Reel Clip' },
] as const;

export default function PulseComposeModal() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const { addPulsePost } = useAppStore();

  const [kind, setKind] = useState<'feed' | 'reel'>('feed');
  const [audience, setAudience] = useState<PulseAudience>('Crew');
  const [tag, setTag] = useState('PR');
  const [caption, setCaption] = useState('');
  const [mediaKey, setMediaKey] = useState<string | undefined>('pulse_bench');

  const handlePublish = async () => {
    if (!caption.trim()) return;
    await addPulsePost({
      audience,
      kind,
      tag,
      caption: caption.trim(),
      mediaKey,
    });
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/pulse');
    }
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
            <Text style={[TYPOGRAPHY.headlineLg, { color: colors.text }]}>Share to Pulse</Text>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.closeBtn, { backgroundColor: colors.glassElevated }]}
            >
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <GlassCard style={{ padding: cardPadding, gap: 12 }}>
            <Text style={[TYPOGRAPHY.labelMd, { color: colors.muted }]}>FORMAT</Text>
            <View style={styles.chipRow}>
              <GlassPill
                label="Feed Post"
                active={kind === 'feed'}
                onPress={() => setKind('feed')}
              />
              <GlassPill
                label="Vertical Reel"
                active={kind === 'reel'}
                onPress={() => {
                  setKind('reel');
                  if (!mediaKey) setMediaKey('pulse_reel');
                }}
              />
            </View>

            <Text style={[TYPOGRAPHY.labelMd, { color: colors.muted, marginTop: 6 }]}>
              WHO CAN SEE THIS
            </Text>
            <View style={styles.chipRow}>
              {AUDIENCES.map((a) => (
                <GlassPill
                  key={a.id}
                  label={a.label}
                  active={audience === a.id}
                  onPress={() => setAudience(a.id)}
                />
              ))}
            </View>

            <Text style={[TYPOGRAPHY.labelMd, { color: colors.muted, marginTop: 6 }]}>
              GYM TOPIC
            </Text>
            <View style={styles.chipRow}>
              {TAGS.map((t) => (
                <GlassPill key={t} label={t} active={tag === t} onPress={() => setTag(t)} />
              ))}
            </View>

            <Text style={[TYPOGRAPHY.labelMd, { color: colors.muted, marginTop: 6 }]}>
              CAPTION
            </Text>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              multiline
              placeholder="Share a win, form cue, or discipline thought..."
              placeholderTextColor={colors.muted}
              style={[
                TYPOGRAPHY.bodyMd,
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.glassResting,
                  borderColor: colors.softEdge,
                },
              ]}
            />

            <Text style={[TYPOGRAPHY.labelMd, { color: colors.muted, marginTop: 6 }]}>
              DEMO ATTACHMENT
            </Text>
            <View style={styles.chipRow}>
              {MEDIA_OPTIONS.map((m) => (
                <GlassPill
                  key={m.label}
                  label={m.label}
                  active={mediaKey === m.key}
                  onPress={() => setMediaKey(m.key)}
                />
              ))}
            </View>
          </GlassCard>

          <GlassButton label="Publish to Pulse" onPress={handlePublish} />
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: {
    minHeight: 110,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 12,
    textAlignVertical: 'top',
  },
});
