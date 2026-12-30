import React, { useState } from 'react';
import {
  Image,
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
  Bookmark,
  MessageCircle,
  Play,
  Plus,
  Users,
  Utensils,
  Zap,
} from 'lucide-react-native';
import { RADII, TYPOGRAPHY, useResponsive, useThemeColors } from '../../src/theme';
import { GlassButton, GlassCanvas, GlassCard, GlassPill } from '../../src/components/glass';
import { CrewStatusStrip } from '../../src/components/CrewStatusStrip';
import { Rise } from '../../src/components/Rise';
import { AnimatedTag, DepthCarousel, PaperFoldItem, TextDecode } from '../../src/components/motion';
import { useAppStore } from '../../src/store/useAppStore';
import { PulseAudience, PulseReaction } from '../../src/types/models';
import { CREW_IMAGES } from '../../src/utils/media';

const FUEL_IDEAS = [
  {
    id: 'f1',
    title: 'Hostel High-Protein Bowl',
    sub: 'Paneer / eggs + rice + greens · 10 min',
  },
  {
    id: 'f2',
    title: 'Pre-Session Banana & Oats',
    sub: 'Quick carbs 35 min before lifting',
  },
  {
    id: 'f3',
    title: 'Post-Lift Greek Yogurt Cup',
    sub: 'Yogurt + berries + roasted seeds',
  },
];

const REACTIONS: { id: PulseReaction; label: string }[] = [
  { id: 'Respect', label: 'Respect' },
  { id: 'Inspired', label: 'Inspired' },
  { id: 'Felt that', label: 'Felt that' },
];

export default function PulseScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { pagePadding, cardPadding, cardGap, width } = useResponsive();
  const {
    activePlace,
    pulsePosts,
    pulseComments,
    gymPool,
    togglePulseReaction,
    toggleSavePulsePost,
    addPulseComment,
    togglePoolConnect,
  } = useAppStore();

  const [viewMode, setViewMode] = useState<'feed' | 'reels'>('feed');
  const [audienceFilter, setAudienceFilter] = useState<'all' | PulseAudience>('all');
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [dismissedPostIds, setDismissedPostIds] = useState<string[]>([]);
  const [postsLimit, setPostsLimit] = useState(8);

  const filteredPosts = pulsePosts.filter((p) => {
    if (viewMode === 'reels' && p.kind !== 'reel') return false;
    if (viewMode === 'feed' && p.kind !== 'feed') return false;
    if (audienceFilter === 'all') return true;
    return p.audience === audienceFilter;
  });

  const handleSendComment = async (postId: string) => {
    if (!commentText.trim()) return;
    await addPulseComment(postId, commentText.trim());
    setCommentText('');
  };

  return (
    <GlassCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: pagePadding,
            paddingTop: 12,
            paddingBottom: 110,
            gap: cardGap,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Rise index={0}>
            <View style={{ marginBottom: 2 }}>
              <TextDecode
                text={viewMode === 'feed' ? 'Pulse Feed' : 'Pulse Reels'}
                triggerKey={viewMode}
                style={TYPOGRAPHY.headlineLg}
                color={colors.text}
              />
            </View>
            <View style={styles.header}>
              <GlassCard style={{ padding: 4, flex: 1, maxWidth: 185 }}>
                <View style={styles.rowGap6}>
                  {(
                    [
                      { id: 'feed', label: 'Feed' },
                      { id: 'reels', label: 'Reels' },
                    ] as const
                  ).map((mode) => {
                    const active = viewMode === mode.id;
                    return (
                      <TouchableOpacity
                        key={mode.id}
                        onPress={() => setViewMode(mode.id)}
                        activeOpacity={0.85}
                        style={[
                          styles.switchTab,
                          { backgroundColor: active ? colors.glassElevated : 'transparent' },
                        ]}
                      >
                        <Text
                          style={[
                            TYPOGRAPHY.labelMd,
                            { color: active ? colors.text : colors.muted },
                          ]}
                        >
                          {mode.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </GlassCard>

              <TouchableOpacity
                onPress={() => router.push('/pulse/compose')}
                activeOpacity={0.85}
                style={[styles.composeCircle, { backgroundColor: colors.accent }]}
              >
                <Plus size={20} color={colors.onAccent} />
              </TouchableOpacity>
            </View>
          </Rise>

          {/* Status Strip */}
          <Rise index={1}>
            <CrewStatusStrip rightLabel="Push Crew" />
          </Rise>

          {/* Audience Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {(
              [
                { id: 'all', label: 'Everyone' },
                { id: 'Crew', label: 'Crew' },
                { id: 'My Gym', label: 'My Gym' },
                { id: 'Anonymous', label: 'Anonymous' },
              ] as const
            ).map((f) => (
              <AnimatedTag
                key={f.id}
                label={f.label}
                active={audienceFilter === f.id}
                onPress={() => setAudienceFilter(f.id)}
              />
            ))}
          </ScrollView>

          {/* A2: Local Gym Pool Discovery when My Gym is selected */}
          {audienceFilter === 'My Gym' && (
            <Rise index={2}>
              <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowGap8}>
                    <Users size={16} color={colors.accent} />
                    <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                      {activePlace?.name || 'Local Gym'} Pool
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                    Window only · Private
                  </Text>
                </View>

                <View style={{ gap: 10 }}>
                  {gymPool.map((member) => (
                    <View
                      key={member.id}
                      style={[
                        styles.poolRow,
                        { backgroundColor: colors.glassResting, borderColor: colors.softEdge },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                          {member.alias}
                        </Text>
                        <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                          {member.experienceTag} · {member.windowLabel} window
                        </Text>
                      </View>
                      <GlassPill
                        label={member.connected ? 'Connected' : 'Connect'}
                        active={member.connected}
                        onPress={() => togglePoolConnect(member.id)}
                      />
                    </View>
                  ))}
                </View>
              </GlassCard>
            </Rise>
          )}

          {/* A3: Simple Fuel Ideas Strip (in Feed mode) */}
          {viewMode === 'feed' && (
            <Rise index={2}>
              <View style={{ gap: 8 }}>
                <View style={styles.rowGap8}>
                  <Utensils size={14} color={colors.accent} />
                  <Text style={[TYPOGRAPHY.labelMd, { color: colors.text }]}>
                    Simple Fuel Ideas
                  </Text>
                </View>
                <View style={{ marginHorizontal: -pagePadding }}>
                  <DepthCarousel
                    data={FUEL_IDEAS}
                    itemWidth={224}
                    gap={10}
                    sidePadding={pagePadding}
                    keyExtractor={(idea) => idea.id}
                    renderItem={(idea) => (
                      <GlassCard style={{ padding: 14, gap: 4 }}>
                        <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent }]}>
                          {idea.title}
                        </Text>
                        <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>{idea.sub}</Text>
                      </GlassCard>
                    )}
                  />
                </View>
              </View>
            </Rise>
          )}

          {/* Feed Cards or Vertical Reels */}
          {filteredPosts.length === 0 ? (
            <GlassCard style={{ padding: 24, alignItems: 'center', gap: 8 }}>
              <Zap size={22} color={colors.accent} />
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                No {viewMode === 'reels' ? 'Reels' : 'posts'} in this filter yet
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted, textAlign: 'center' }]}>
                Tap Post to share a workout thought, PR, or form check.
              </Text>
            </GlassCard>
          ) : (
            filteredPosts
              .filter((p) => !dismissedPostIds.includes(p.id))
              .slice(0, postsLimit)
              .map((post, idx) => {
                const postComments = pulseComments.filter((c) => c.postId === post.id);
                const commentsOpen = openCommentsId === post.id;
                const mediaSrc = post.mediaKey
                  ? CREW_IMAGES[post.mediaKey as keyof typeof CREW_IMAGES]
                  : null;
                const reelHeight = Math.min(420, Math.round((width - pagePadding * 2) * 1.15));

                return (
                  <Rise key={post.id} index={idx + 3}>
                    <GlassCard variant="elevated" style={{ padding: cardPadding, gap: 12 }}>
                      <PaperFoldItem
                        isFavorited={post.isSaved}
                        favoriteLabel="Saved"
                        onToggleFavorite={() => toggleSavePulsePost(post.id)}
                        onDismiss={() =>
                          setDismissedPostIds((prev) =>
                            prev.includes(post.id) ? prev : [...prev, post.id]
                          )
                        }
                      >
                        <View style={styles.rowBetween}>
                          <View>
                            <Text style={[TYPOGRAPHY.titleMd, { color: colors.text }]}>
                              {post.audience === 'Anonymous' ? 'Anonymous Lifter' : post.authorAlias}
                            </Text>
                            <Text style={[TYPOGRAPHY.bodySm, { color: colors.muted }]}>
                              {post.placeName} · {post.timeAgo}
                            </Text>
                          </View>
                          <AnimatedTag
                            label={`${post.tag} · ${post.audience.toUpperCase()}`}
                            active={post.audience === 'Crew'}
                          />
                        </View>
                      </PaperFoldItem>

                    {mediaSrc && (
                      <View
                        style={[
                          styles.mediaBox,
                          {
                            height: viewMode === 'reels' ? reelHeight : 190,
                            borderColor: colors.softEdge,
                          },
                        ]}
                      >
                        <Image source={mediaSrc} style={styles.mediaImg} resizeMode="cover" />
                        {viewMode === 'reels' && (
                          <View
                            style={[
                              styles.reelPlayBadge,
                              { backgroundColor: 'rgba(0,0,0,0.65)', borderColor: colors.softEdge },
                            ]}
                          >
                            <Play size={18} color={colors.accent} fill={colors.accent} />
                            <Text style={[TYPOGRAPHY.labelSm, { color: colors.text }]}>
                              9:16 REEL
                            </Text>
                          </View>
                        )}
                      </View>
                    )}

                    <Text style={[TYPOGRAPHY.bodyMd, { color: colors.text }]}>
                      {post.caption}
                    </Text>

                    {/* Calm Reaction Chips (Zero public like counts) */}
                    <View style={styles.rowBetween}>
                      <View style={styles.rowGap6}>
                        {REACTIONS.map((r) => {
                          const active = post.userReaction === r.id;
                          return (
                            <GlassPill
                              key={r.id}
                              label={r.label}
                              active={active}
                              onPress={() => togglePulseReaction(post.id, r.id)}
                            />
                          );
                        })}
                      </View>

                      <View style={styles.rowGap10}>
                        <TouchableOpacity
                          onPress={() => setOpenCommentsId(commentsOpen ? null : post.id)}
                          style={styles.rowGap4}
                        >
                          <MessageCircle size={17} color={colors.muted} />
                          <Text style={[TYPOGRAPHY.labelSm, { color: colors.muted }]}>
                            {postComments.length}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => toggleSavePulsePost(post.id)}>
                          <Bookmark
                            size={17}
                            color={post.isSaved ? colors.accent : colors.muted}
                            fill={post.isSaved ? colors.accent : 'transparent'}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Inline Comments Drawer */}
                    {commentsOpen && (
                      <View
                        style={[
                          styles.commentsBox,
                          { borderTopColor: colors.softEdge },
                        ]}
                      >
                        {postComments.map((c) => (
                          <View key={c.id} style={styles.commentRow}>
                            <Text style={[TYPOGRAPHY.labelMd, { color: colors.accent }]}>
                              {c.authorAlias}:{' '}
                              <Text style={{ color: colors.text, fontWeight: '400' }}>
                                {c.text}
                              </Text>
                            </Text>
                          </View>
                        ))}
                        <View style={styles.commentInputRow}>
                          <TextInput
                            value={commentText}
                            onChangeText={setCommentText}
                            placeholder="Write a reply..."
                            placeholderTextColor={colors.muted}
                            style={[
                              TYPOGRAPHY.bodySm,
                              {
                                flex: 1,
                                color: colors.text,
                                backgroundColor: colors.glassResting,
                                borderRadius: RADII.md,
                                paddingHorizontal: 12,
                                height: 36,
                              },
                            ]}
                          />
                          <GlassPill
                            label="Send"
                            active
                            onPress={() => handleSendComment(post.id)}
                          />
                        </View>
                      </View>
                    )}
                  </GlassCard>
                </Rise>
              );
            })
          )}
          {filteredPosts.filter((p) => !dismissedPostIds.includes(p.id)).length > postsLimit && (
            <GlassButton
              label="Load More Posts"
              variant="secondary"
              onPress={() => setPostsLimit((c) => c + 8)}
            />
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassCanvas>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowGap4: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowGap6: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  rowGap8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowGap10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  composeCircle: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTab: {
    flex: 1,
    height: 36,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADII.md,
  },
  mediaBox: {
    width: '100%',
    borderRadius: RADII.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaImg: { width: '100%', height: '100%' },
  reelPlayBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  commentsBox: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 8,
  },
  commentRow: { paddingVertical: 2 },
  commentInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
});
