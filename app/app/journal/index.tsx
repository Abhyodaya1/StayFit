import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Pin } from 'lucide-react-native';
import { COLORS, RADII, TYPOGRAPHY, useResponsive } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { AnimatedTag, PaperFoldItem, TextDecode } from '../../src/components/motion';
import { progressRepo } from '../../src/db/repos';
import { JournalNoteRow, NoteKind } from '../../src/types/models';

const KINDS: NoteKind[] = ['note', 'plan', 'done', 'pain'];

export default function JournalScreen() {
  const router = useRouter();
  const { pagePadding, cardPadding, cardGap } = useResponsive();
  const [notes, setNotes] = useState<JournalNoteRow[]>([]);
  const [dismissedNoteIds, setDismissedNoteIds] = useState<string[]>([]);
  const [notesLimit, setNotesLimit] = useState(8);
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
              <TextDecode
                text="Training Journal"
                style={TYPOGRAPHY.headlineMd}
                color={COLORS.softWhite}
              />
              <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                Offline form cues &amp; session notes
              </Text>
            </View>
          </View>

          <GlassCard style={{ padding: cardPadding, gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {KINDS.map((k) => (
                <AnimatedTag
                  key={k}
                  label={k.toUpperCase()}
                  active={kind === k}
                  onPress={() => setKind(k)}
                />
              ))}
            </View>
            <TextInput
              nativeID="journal-title"
              value={title}
              onChangeText={setTitle}
              placeholder="Title..."
              placeholderTextColor="#A4AEA5"
              style={[
                TYPOGRAPHY.bodyMd,
                {
                  color: '#F4F7F2',
                  backgroundColor: '#151F16',
                  borderWidth: 1,
                  borderColor: 'rgba(244, 247, 242, 0.16)',
                  borderRadius: RADII.md,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                },
              ]}
            />
            <TextInput
              nativeID="journal-body"
              value={body}
              onChangeText={setBody}
              placeholder="Form cue, plan, or milestone..."
              placeholderTextColor="#A4AEA5"
              multiline
              style={[
                TYPOGRAPHY.bodyMd,
                {
                  color: '#F4F7F2',
                  backgroundColor: '#151F16',
                  borderWidth: 1,
                  borderColor: 'rgba(244, 247, 242, 0.16)',
                  borderRadius: RADII.md,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  minHeight: 82,
                  textAlignVertical: 'top',
                },
              ]}
            />
            <GlassButton label="Save Note" onPress={handleAdd} />
          </GlassCard>

          {notes
            .filter((n) => !dismissedNoteIds.includes(n.id))
            .slice(0, notesLimit)
            .map((n) => (
              <GlassCard key={n.id} style={{ padding: cardPadding, gap: 6 }}>
                <PaperFoldItem
                  isFavorited={n.pinned}
                  favoriteLabel="Pinned"
                  onToggleFavorite={async () => {
                    await progressRepo.togglePinNote(n.id);
                    load();
                  }}
                  onDismiss={() =>
                    setDismissedNoteIds((prev) => (prev.includes(n.id) ? prev : [...prev, n.id]))
                  }
                >
                  <View style={{ gap: 4 }}>
                    <AnimatedTag label={n.kind.toUpperCase()} variant="dark" />
                    <Text style={[TYPOGRAPHY.titleMd, { color: COLORS.softWhite }]}>
                      {n.title}
                    </Text>
                    {n.body ? (
                      <Text style={[TYPOGRAPHY.bodySm, { color: COLORS.mutedText }]}>
                        {n.body}
                      </Text>
                    ) : null}
                  </View>
                </PaperFoldItem>
              </GlassCard>
            ))}
          {notes.filter((n) => !dismissedNoteIds.includes(n.id)).length > notesLimit && (
            <GlassButton
              label="Show More Notes"
              variant="secondary"
              onPress={() => setNotesLimit((c) => c + 8)}
            />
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
