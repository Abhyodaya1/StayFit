import React from 'react';
import {
  Flame,
  Sparkles,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Music2,
  Camera,
  Shield,
  Zap,
  HeartHandshake,
  WifiOff,
  CheckCircle2,
  Swords
} from 'lucide-react';
import { READINESS_MODES, COOP_CREW_BOSS } from '../data/sampleData';

export default function HomeTab({
  crewMembers,
  pointsToday,
  dailyPointCap,
  readiness,
  setReadiness,
  cheeredIds,
  onCheerFriend,
  onStartWorkout,
  onStartRescue,
  onOpenScanner,
  currentJam,
  isPlaying,
  setIsPlaying,
  onNextJam,
  onPrevJam,
  shareJamWithCrew,
  setShareJamWithCrew,
  todaySplit,
  todayExercises
}) {
  const mode = READINESS_MODES[readiness];
  const bossPct = Math.min(100, Math.round((COOP_CREW_BOSS.currentKg / COOP_CREW_BOSS.targetKg) * 100));
  const rescueMember = crewMembers.find((m) => m.needsRescue);

  return (
    <div className="space-y-4 pb-6">
      {/* Top Buddy Header: Crew Flame + Daily-Capped Points + Offline Pill */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Hey Arjun 👋</h1>
            <span className="glass-pill px-2 py-0.5 rounded-full text-[10px] font-semibold text-[#2DD4BF] flex items-center gap-1">
              <WifiOff className="w-3 h-3" /> Offline Ready
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Solo Buddy • Weekly Crew Flame <span className="text-[#FDBA74] font-semibold">4 wks lit</span>
          </p>
        </div>

        <div className="glass-pill px-3 py-1.5 rounded-2xl text-right">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Daily Cap</div>
          <div className="font-mono-num text-sm font-bold text-[#2DD4BF]">
            {pointsToday} <span className="text-slate-400 font-normal">/ {dailyPointCap} pts</span>
          </div>
        </div>
      </div>

      {/* 1. Friend Crew Rings Strip (Pinned Ahead of Personal Stats) */}
      <div className="glass-card rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#FDBA74]" />
            <span className="text-sm font-semibold text-white">Your Crew (5 Friends)</span>
          </div>
          <span className="text-[11px] text-[#FDBA74] font-medium">3×/wk Flame Goal</span>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {crewMembers.map((member) => {
            const pct = Math.min(100, (member.sessionsThisWeek / member.weeklyGoal) * 100);
            const cheered = cheeredIds.includes(member.id);
            const isYou = member.id === 'u-you';

            return (
              <div
                key={member.id}
                className="flex flex-col items-center min-w-[68px] shrink-0"
              >
                <div className="relative p-[3px] rounded-full" style={{
                  background: `conic-gradient(${member.needsRescue ? '#FB7185' : '#2DD4BF'} ${pct}%, rgba(255,255,255,0.12) ${pct}%)`
                }}>
                  <div
                    className={`w-12 h-12 rounded-full bg-gradient-to-br ${member.gradient} flex items-center justify-center text-xs font-bold text-[#0A0D16] border-2 border-[#0A0D16]`}
                  >
                    {member.initials}
                  </div>
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-[#0A0D16] border border-white/15 text-[9px] font-mono-num font-bold text-white">
                    {member.sessionsThisWeek}/{member.weeklyGoal}
                  </span>
                </div>

                <span className="text-[11px] font-medium text-slate-200 mt-2 truncate max-w-[66px]">
                  {isYou ? 'You' : member.name}
                </span>

                {!isYou ? (
                  <button
                    onClick={() => onCheerFriend(member.id)}
                    disabled={cheered}
                    className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition ${
                      cheered
                        ? 'bg-[#2DD4BF]/20 text-[#2DD4BF] border border-[#2DD4BF]/30'
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                    }`}
                  >
                    {cheered ? 'Cheered ✓' : 'Cheer +5'}
                  </button>
                ) : (
                  <span className="mt-1 text-[10px] text-[#2DD4BF] font-medium">{member.elo} ELO</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Rescue Mission Banner */}
        {rescueMember && (
          <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#FB7185]/20 border border-[#FB7185]/40 flex items-center justify-center shrink-0">
                <HeartHandshake className="w-4 h-4 text-[#FB7185]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  Rescue Mission: {rescueMember.name}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {rescueMember.rescueNote}
                </p>
              </div>
            </div>
            <button
              onClick={onStartRescue}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FDBA74] to-[#FB7185] text-[#0A0D16] text-xs font-bold shadow-lg shadow-[#FB7185]/20 active:scale-95 transition"
            >
              Train +25
            </button>
          </div>
        )}
      </div>

      {/* 2. Protect / Maintain / Progress Readiness Selector */}
      <div className="glass-card rounded-3xl p-4">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Today’s Energy Mode
          </span>
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
            style={{
              color: mode.color,
              borderColor: `${mode.color}44`,
              backgroundColor: `${mode.color}18`
            }}
          >
            {mode.badge}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {Object.values(READINESS_MODES).map((item) => {
            const active = readiness === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setReadiness(item.id)}
                className={`py-2.5 px-2 rounded-2xl text-xs font-bold transition flex flex-col items-center gap-1 border ${
                  active
                    ? 'bg-white/12 text-white border-white/30 shadow-md'
                    : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/8'
                }`}
              >
                <span className="flex items-center gap-1">
                  {item.id === 'protect' && <Shield className="w-3.5 h-3.5 text-[#7DD3FC]" />}
                  {item.id === 'maintain' && <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  {item.id === 'progress' && <Zap className="w-3.5 h-3.5 text-[#A78BFA]" />}
                  {item.label}
                </span>
                <span className="text-[10px] font-normal opacity-80">{item.durationMin} min</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-300 mt-3 leading-relaxed">
          {mode.message}
        </p>
      </div>

      {/* 3. Spotify & YouTube Music "Crew Jams" Mini-Player */}
      <div className="glass-card rounded-3xl p-4 border-[#A78BFA]/25">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#A78BFA]/20 border border-[#A78BFA]/40 flex items-center justify-center">
              <Music2 className="w-3.5 h-3.5 text-[#A78BFA]" />
            </div>
            <div>
              <span className="text-xs font-bold text-white">Crew Jams</span>
              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                {currentJam.platform}
              </span>
            </div>
          </div>

          <button
            onClick={() => setShareJamWithCrew(!shareJamWithCrew)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition border ${
              shareJamWithCrew
                ? 'bg-[#A78BFA]/25 text-[#E9D5FF] border-[#A78BFA]/50'
                : 'bg-white/5 text-slate-400 border-white/10'
            }`}
          >
            {shareJamWithCrew ? 'Sharing to Crew ●' : 'Share to Crew'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 mt-2">
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{currentJam.track}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {currentJam.artist} • {currentJam.bpm} BPM • Shared by {currentJam.sharedBy}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={onPrevJam}
              aria-label="Previous track"
              className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-200 transition"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? 'Pause track' : 'Play track'}
              className="w-9 h-9 rounded-full bg-[#A78BFA] hover:bg-[#C4B5FD] text-[#0A0D16] flex items-center justify-center transition shadow-lg shadow-[#A78BFA]/30"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              onClick={onNextJam}
              aria-label="Next track"
              className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-200 transition"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Today's Guided Routine + Quick Equipment Scan CTA */}
      <div className="glass-card-elevated rounded-3xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Today’s A/B/C Split • {todaySplit}
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              {todaySplit} Day ({mode.durationMin} min)
            </h2>
            <p className="text-xs text-slate-400">
              {todayExercises.length} vetted exercises • Distraction-free offline mode
            </p>
          </div>
          <button
            onClick={onOpenScanner}
            className="glass-pill px-3 py-2 rounded-2xl text-xs font-semibold text-slate-200 hover:bg-white/15 flex items-center gap-1.5 shrink-0 transition"
          >
            <Camera className="w-3.5 h-3.5 text-[#2DD4BF]" />
            Scan Gym
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {todayExercises.slice(0, 3).map((ex, i) => (
            <div
              key={ex.id}
              className="flex items-center justify-between px-3 py-2 rounded-2xl bg-white/5 border border-white/8"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-5 h-5 rounded-full bg-[#2DD4BF]/20 text-[#2DD4BF] text-[11px] font-mono-num font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{ex.name}</p>
                  <p className="text-[10px] text-slate-400 capitalize">
                    {ex.equipment} • {Math.max(2, Math.round(ex.default_sets * mode.setsMultiplier))} sets × {ex.default_reps} reps
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-mono-num shrink-0">{ex.rest_sec}s rest</span>
            </div>
          ))}
        </div>

        <button
          onClick={onStartWorkout}
          className="mt-4 w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] text-[#0A0D16] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#2DD4BF]/25 active:scale-[0.98] transition"
        >
          <Sparkles className="w-4 h-4" />
          Start Distraction-Free Workout (+20 pts)
        </button>
      </div>

      {/* 5. Co-op Crew Boss */}
      <div className="glass-card rounded-3xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#FB7185]" />
            <span className="text-xs font-bold text-white">{COOP_CREW_BOSS.name}</span>
          </div>
          <span className="text-[11px] text-slate-400">{COOP_CREW_BOSS.timeLeft}</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FDBA74] via-[#FB7185] to-[#A78BFA]"
            style={{ width: `${bossPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[11px]">
          <span className="font-mono-num text-slate-300">
            {COOP_CREW_BOSS.currentKg.toLocaleString()} / {COOP_CREW_BOSS.targetKg.toLocaleString()} kg lifted
          </span>
          <span className="text-[#FDBA74] font-semibold">{bossPct}%</span>
        </div>
      </div>
    </div>
  );
}
