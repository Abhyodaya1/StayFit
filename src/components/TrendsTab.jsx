import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  EyeOff,
  Share2,
  Plus,
  Music2,
  Users,
  Globe,
  Flame,
  X
} from 'lucide-react';

export default function TrendsTab({ posts, onToggleReaction, onAddPost }) {
  const [audienceFilter, setAudienceFilter] = useState('All');
  const [showComposer, setShowComposer] = useState(false);
  const [shareModalPost, setShareModalPost] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newAudience, setNewAudience] = useState('Crew');

  const filteredPosts =
    audienceFilter === 'All'
      ? posts
      : posts.filter((p) => p.audience === audienceFilter);

  const handlePublish = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddPost({
      id: `post-${Date.now()}`,
      author: 'You (Arjun)',
      initials: 'AR',
      badge: '🔥 Locked In',
      audience: newAudience,
      timeAgo: 'Just now',
      type: 'milestone',
      title: newTitle.trim(),
      subtitle: 'IronPulse Andheri • Verified Win',
      metric: '+20 Crew Pts',
      caption: newCaption.trim() || 'Showed up and stayed consistent!',
      musicTag: 'Spotify • Naatu Naatu (Gym Edit)',
      exifStripped: true,
      faceBlurred: true,
      reactions: { fire: 1, clap: 0, muscle: 0 },
      userReacted: []
    });
    setNewTitle('');
    setNewCaption('');
    setShowComposer(false);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Trends & Wins <Sparkles className="w-4 h-4 text-[#FDBA74]" />
          </h1>
          <p className="text-xs text-slate-400">
            Strava-style milestones • Zero body-shaming or public like counts
          </p>
        </div>
        <button
          onClick={() => setShowComposer(!showComposer)}
          className="px-3 py-2 rounded-2xl bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] text-[#0A0D16] text-xs font-bold flex items-center gap-1 shadow-lg shadow-[#2DD4BF]/20"
        >
          <Plus className="w-3.5 h-3.5" /> Post Win
        </button>
      </div>

      {/* Audience Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {['All', 'Crew', 'My Gym', 'Everyone'].map((tab) => (
          <button
            key={tab}
            onClick={() => setAudienceFilter(tab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition shrink-0 border ${
              audienceFilter === tab
                ? 'bg-[#2DD4BF]/20 text-[#2DD4BF] border-[#2DD4BF]/40'
                : 'bg-white/5 text-slate-400 border-white/10'
            }`}
          >
            {tab === 'Crew' ? 'Crew (Default)' : tab}
          </button>
        ))}
      </div>

      {/* Composer */}
      {showComposer && (
        <form onSubmit={handlePublish} className="glass-card-elevated rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Share a Milestone or PR</span>
            <div className="flex items-center gap-2 text-[10px] text-[#2DD4BF]">
              <ShieldCheck className="w-3.5 h-3.5" /> Auto EXIF-Strip + Face Blur
            </div>
          </div>
          <input
            type="text"
            placeholder="e.g., First 30-min Pull Day Complete!"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-2xl bg-white/8 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#2DD4BF]"
          />
          <textarea
            rows={2}
            placeholder="How did it feel? (No diet/weight-shaming posts)"
            value={newCaption}
            onChange={(e) => setNewCaption(e.target.value)}
            className="w-full px-3 py-2 rounded-2xl bg-white/8 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#2DD4BF]"
          />
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {['Crew', 'My Gym', 'Everyone'].map((aud) => (
                <button
                  type="button"
                  key={aud}
                  onClick={() => setNewAudience(aud)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                    newAudience === aud
                      ? 'bg-[#A78BFA]/25 text-[#E9D5FF] border-[#A78BFA]/40'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {aud}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[#2DD4BF] text-[#0A0D16] text-xs font-bold"
            >
              Publish
            </button>
          </div>
        </form>
      )}

      {/* Feed Cards */}
      <div className="space-y-3">
        {filteredPosts.map((post) => (
          <div key={post.id} className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2DD4BF] to-[#A78BFA] flex items-center justify-center text-xs font-bold text-[#0A0D16]">
                  {post.initials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white">{post.author}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                      {post.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">{post.timeAgo}</p>
                </div>
              </div>

              <span className="glass-pill px-2 py-0.5 rounded-full text-[10px] text-slate-300 flex items-center gap-1">
                {post.audience === 'Crew' ? (
                  <Users className="w-2.5 h-2.5 text-[#2DD4BF]" />
                ) : (
                  <Globe className="w-2.5 h-2.5 text-[#A78BFA]" />
                )}
                {post.audience}
              </span>
            </div>

            {/* Auto-Made Milestone Banner */}
            <div className="rounded-2xl p-3.5 bg-gradient-to-br from-[#2DD4BF]/15 via-[#A78BFA]/10 to-transparent border border-white/12">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-[#2DD4BF]">
                    {post.type === 'pr' ? 'Personal Record' : post.type === 'first_win' ? 'First Win' : 'Crew Milestone'}
                  </span>
                  <h3 className="text-base font-bold text-white mt-0.5">{post.title}</h3>
                  <p className="text-[11px] text-slate-300">{post.subtitle}</p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-[#0A0D16]/70 border border-[#2DD4BF]/30 font-mono-num text-xs font-bold text-[#2DD4BF] shrink-0">
                  {post.metric}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">{post.caption}</p>

            {/* Safety & Music Tags */}
            <div className="flex flex-wrap items-center gap-1.5">
              {post.musicTag && (
                <span className="px-2 py-0.5 rounded-full bg-[#A78BFA]/15 border border-[#A78BFA]/30 text-[10px] text-[#E9D5FF] flex items-center gap-1">
                  <Music2 className="w-2.5 h-2.5" /> {post.musicTag}
                </span>
              )}
              {post.exifStripped && (
                <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5 text-[#2DD4BF]" /> EXIF Stripped
                </span>
              )}
              {post.faceBlurred && (
                <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-slate-400 flex items-center gap-1">
                  <EyeOff className="w-2.5 h-2.5 text-[#7DD3FC]" /> Bystander Blur
                </span>
              )}
            </div>

            {/* Reactions + Share Card */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <div className="flex gap-1.5">
                {[
                  { key: 'fire', emoji: '🔥' },
                  { key: 'clap', emoji: '👏' },
                  { key: 'muscle', emoji: '💪' }
                ].map((r) => {
                  const active = post.userReacted.includes(r.key);
                  return (
                    <button
                      key={r.key}
                      onClick={() => onToggleReaction(post.id, r.key)}
                      className={`px-2.5 py-1 rounded-full text-xs transition border flex items-center gap-1 ${
                        active
                          ? 'bg-[#FDBA74]/20 border-[#FDBA74]/40 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{r.emoji}</span>
                      {post.audience === 'Crew' && (
                        <span className="font-mono-num text-[10px]">{post.reactions[r.key]}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setShareModalPost(post)}
                className="px-2.5 py-1 rounded-full bg-white/8 hover:bg-white/15 text-[11px] font-semibold text-slate-200 flex items-center gap-1"
              >
                <Share2 className="w-3 h-3 text-[#2DD4BF]" /> Story Card
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Share PR Story Card Modal */}
      {shareModalPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] glass-card-elevated rounded-3xl p-5 relative">
            <button
              onClick={() => setShareModalPost(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="rounded-2xl p-5 obsidian-canvas border border-[#2DD4BF]/30 text-center space-y-3">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2DD4BF]/20 text-[#2DD4BF] text-[10px] font-bold">
                <Flame className="w-3 h-3" /> CREW MILESTONE CARD
              </div>
              <h3 className="text-xl font-extrabold text-white">{shareModalPost.title}</h3>
              <p className="text-xs text-slate-300">{shareModalPost.subtitle}</p>
              <div className="py-2 px-4 rounded-xl bg-white/10 inline-block font-mono-num text-lg font-bold text-[#FDBA74]">
                {shareModalPost.metric}
              </div>
              <p className="text-[10px] text-slate-400">
                Built with Crew • Zero-Red Consistency
              </p>
            </div>
            <button
              onClick={() => setShareModalPost(null)}
              className="mt-4 w-full py-3 rounded-2xl bg-[#2DD4BF] text-[#0A0D16] font-bold text-xs"
            >
              Export for WhatsApp / IG Story
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
