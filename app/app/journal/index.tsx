import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Pin } from 'lucide-react-native';
import { COLORS, RADII, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { progressRepo } from '../../src/db/repos';
import { JournalNoteRow, NoteKind } from '../../src/types/models';

const KINDS: NoteKind[] = ['note', 'plan', 'done', 'pain'];

export default function JournalScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const [notes, setNotes] = useState<JournalNoteRow[]>([]);
  const [kind, setKind] = useState<NoteKind>('note');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const load = () => progressRepo.getNotes().then(setNotes);
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async () => {
    if (!title.trim()) return;
    await progressRepo.addNote(title.trim(), body.trim(), kind);
    setTitle('');
    setBody('');
    load();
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
              <Text style={[TYPOGRAPHY.headlineMd, { color: COLORS.softWhite }]}>
                Training Journal
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Offline form cues &amp; session notes
              </Text>
            </View>
          </View>

          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {KINDS.map((k) => (
                <GlassPill
                  key={k}
                  label={k.toUpperCase()}
                  active={kind === k}
                  onPress={() => setKind(k)}
                />
              ))}
            </View>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title..."
              placeholderTextColor={COLORS.mutedText}
              style={styles.input}
            />
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Form cue, plan, or milestone..."
              placeholderTextColor={COLORS.mutedText}
              multiline
              style={[styles.input, { minHeight: 68 }]}
            />
            <GlassButton label="Save Note" onPress={handleAdd} />
          </GlassCard>

          {notes.map((n) => (
            <GlassCard key={n.id} style={{ padding: cardPadding, gap: 6 }}>
              <View style={styles.rowBetween}>
                <GlassPill label={n.kind.toUpperCase()} />
                <TouchableOpacity
                  onPress={async () => {
                    await progressRepo.togglePinNote(n.id);
                    load();
                  }}
                >
                  <Pin
                    size={16}
                    color={n.pinned ? COLORS.champagneGold : COLORS.mutedText}
                  />
                </TouchableOpacity>
              </View>
              <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>{n.title}</Text>
              {n.body ? (
                <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>{n.body}</Text>
              ) : null}
            </GlassCard>
          ))}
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
  input: {
    backgroundColor: COLORS.glassBlankNeutral,
    borderWidth: 1,
    borderColor: COLORS.neutralBorder,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.softWhite,
  },
});
