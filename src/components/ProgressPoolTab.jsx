import React, { useState } from 'react';
import {
  Trophy,
  TrendingUp,
  Download,
  Users,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';
import {
  CHESS_STAGES,
  LEAGUE_STANDINGS,
  HEATMAP_WEEKS,
  PR_CURVES,
  GYM_POOL_MEMBERS
} from '../data/sampleData';

export default function ProgressPoolTab({ userElo, journalEntries, onAddJournal }) {
  const [subTab, setSubTab] = useState('charts'); // 'charts' | 'chess' | 'gympool' | 'journal'
  const [selectedMetric, setSelectedMetric] = useState('Deadlift');
  const [showBodyWeight, setShowBodyWeight] = useState(false);
  const [poolFilter, setPoolFilter] = useState('All'); // 'All' | 'Happy to Help' | 'Same Gender'
  const [requestedIds, setRequestedIds] = useState([]);

  const [journalType, setJournalType] = useState('Win');
  const [journalText, setJournalText] = useState('');

  const availableMetrics = showBodyWeight
    ? ['Deadlift', 'Bench Press', 'Lat Pulldown', 'Body Weight']
    : ['Deadlift', 'Bench Press', 'Lat Pulldown'];

  const curveData = PR_CURVES[selectedMetric] || PR_CURVES.Deadlift;
  const maxVal = Math.max(...curveData.map((d) => d.value));
  const minVal = Math.min(...curveData.map((d) => d.value));

  // Build SVG polyline points
  const points = curveData
    .map((d, i) => {
      const x = (i / (curveData.length - 1)) * 260 + 20;
      const norm = maxVal === minVal ? 0.5 : (d.value - minVal) / (maxVal - minVal);
      const y = 90 - norm * 65;
      return `${x},${y}`;
    })
    .join(' ');

  const handleExportJson = () => {
    const payload = {
      app: 'Crew Gym Buddy',
      exportedAt: new Date().toISOString(),
      elo: userElo,
      prCurves: PR_CURVES,
      journalEntries
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crew-offline-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredPool = GYM_POOL_MEMBERS.filter((m) => {
    if (poolFilter === 'Happy to Help') return m.happyToHelp;
    if (poolFilter === 'Same Gender') return m.gender === 'Male';
    return true;
  });

  const handleJournalSubmit = (e) => {
    e.preventDefault();
    if (!journalText.trim()) return;
    onAddJournal({
      id: `j-${Date.now()}`,
      type: journalType,
      text: journalText.trim(),
      date: 'Today'
    });
    setJournalText('');
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Progress & Pool</h1>
          <p className="text-xs text-slate-400">
            Zero-red consistency • 5-Stage Chess ELO • Local Gym Pool
          </p>
        </div>
        <button
          onClick={handleExportJson}
          className="glass-pill px-3 py-1.5 rounded-2xl text-[11px] font-semibold text-[#2DD4BF] flex items-center gap-1"
        >
          <Download className="w-3.5 h-3.5" /> Backup
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'charts', label: '📈 Charts & Heatmap' },
          { id: 'chess', label: '♟️ 5-Stage ELO' },
          { id: 'gympool', label: '🏋️ Gym Pool' },
          { id: 'journal', label: '📓 Mascot & Journal' }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition ${
              subTab === t.id
                ? 'bg-[#A78BFA]/20 text-[#E9D5FF] border-[#A78BFA]/45'
                : 'bg-white/5 text-slate-400 border-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SUBTAB 1: POSITIVE HEATMAP & FUNKY PR CHARTS */}
      {subTab === 'charts' && (
        <div className="space-y-3">
          {/* Positive-Only Consistency Heatmap */}
          <div className="glass-card rounded-3xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-white">Positive Consistency Heatmap</h2>
                <p className="text-[11px] text-slate-400">
                  Missed days stay blank frosted glass—never red
                </p>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#2DD4BF]">31 sessions</span>
            </div>

            <div className="grid grid-cols-10 gap-1.5">
              {HEATMAP_WEEKS.map((week, wIdx) => (
                <div key={wIdx} className="space-y-1.5">
                  {week.map((val, dIdx) => (
                    <div
                      key={dIdx}
                      className={`w-full aspect-square rounded-[5px] border ${
                        val === 3
                          ? 'bg-[#FDBA74] border-[#FDBA74] shadow-sm shadow-[#FDBA74]/40'
                          : val === 2
                          ? 'bg-[#2DD4BF] border-[#2DD4BF]'
                          : val === 1
                          ? 'bg-[#7DD3FC]/40 border-[#7DD3FC]/40'
                          : 'bg-white/5 border-white/8'
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-3 text-[10px] text-slate-400">
              <span>10 weeks ago</span>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#2DD4BF]" /> Workout
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#FDBA74]" /> Crew PR
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-white/10" /> Blank
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Exercise PR Curve */}
          <div className="glass-card-elevated rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#2DD4BF]" />
                <h2 className="text-sm font-bold text-white">PR & Volume Curves</h2>
              </div>
              <button
                onClick={() => {
                  const next = !showBodyWeight;
                  setShowBodyWeight(next);
                  if (!next && selectedMetric === 'Body Weight') setSelectedMetric('Deadlift');
                }}
                className="text-[10px] text-slate-300 flex items-center gap-1 glass-pill px-2 py-1 rounded-full"
              >
                {showBodyWeight ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                Body Weight
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {availableMetrics.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMetric(m)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                    selectedMetric === m
                      ? 'bg-[#2DD4BF] text-[#0A0D16]'
                      : 'bg-white/8 text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Funky Glowing SVG Chart */}
            <div className="rounded-2xl bg-[#0D1322]/90 border border-white/10 p-3">
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-xs text-slate-400">{selectedMetric} Progress</span>
                <span className="font-mono-num text-base font-bold text-[#2DD4BF]">
                  {curveData[0].value} → {curveData[curveData.length - 1].value} kg
                </span>
              </div>

              <svg viewBox="0 0 300 110" className="w-full h-28 overflow-visible">
                <defs>
                  <linearGradient id="prLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#A78BFA" />
                    <stop offset="100%" stopColor="#2DD4BF" />
                  </linearGradient>
                </defs>
                <polyline
                  fill="none"
                  stroke="url(#prLine)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
                {curveData.map((d, i) => {
                  const x = (i / (curveData.length - 1)) * 260 + 20;
                  const norm = maxVal === minVal ? 0.5 : (d.value - minVal) / (maxVal - minVal);
                  const y = 90 - norm * 65;
                  return (
                    <g key={d.week}>
                      <circle cx={x} cy={y} r="4.5" fill="#2DD4BF" stroke="#0A0D16" strokeWidth="2" />
                      <text x={x} y="106" textAnchor="middle" fill="#94A3B8" fontSize="9">
                        {d.week}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: 5-STAGE CHESS-STYLE ELO LEAGUES */}
      {subTab === 'chess' && (
        <div className="space-y-3">
          <div className="glass-card-elevated rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#2DD4BF]">
                  Current Chess Rank • QR Verified
                </span>
                <h2 className="text-xl font-extrabold text-white mt-0.5">
                  🛡️ Challenger I — <span className="font-mono-num text-[#2DD4BF]">{userElo}</span> ELO
                </h2>
                <p className="text-[11px] text-slate-400">
                  Floor protected at 900 ELO • 0 loss on planned breaks
                </p>
              </div>
              <Trophy className="w-8 h-8 text-[#FDBA74]" />
            </div>

            {/* 5-Stage Ladder */}
            <div className="mt-4 space-y-2">
              {CHESS_STAGES.map((stage) => {
                const isCurrent = stage.id === 'challenger';
                return (
                  <div
                    key={stage.id}
                    className={`p-3 rounded-2xl border ${
                      isCurrent
                        ? 'bg-[#2DD4BF]/12 border-[#2DD4BF]/45'
                        : 'bg-white/5 border-white/8'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        {stage.icon} {stage.name}
                      </span>
                      <span className="font-mono-num text-[11px] font-semibold" style={{ color: stage.color }}>
                        {stage.range}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Levels: {stage.levels.join(' • ')}
                    </p>
                    <p className="text-[10px] text-slate-300 mt-0.5">Perk: {stage.perk}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 20-Person Weekly League Table (No Last Place) */}
          <div className="glass-card rounded-3xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-white">Weekly League Cohort (Challenger Pool)</h3>
            {LEAGUE_STANDINGS.map((row) => (
              <div
                key={row.rank}
                className={`flex items-center justify-between px-3 py-2 rounded-2xl border ${
                  row.isYou
                    ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/40'
                    : 'bg-white/4 border-white/8'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-num text-xs font-bold text-slate-400 w-5">
                    #{row.rank}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">{row.name}</p>
                    <p className="text-[10px] text-slate-400">
                      {row.tag} • {row.workouts} sessions
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono-num text-xs font-bold text-white">{row.elo}</p>
                  <p className="font-mono-num text-[10px] text-[#2DD4BF]">{row.weeklyDelta} wk</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: GYM POOL LOCAL COMMUNITY & HAPPY TO HELP */}
      {subTab === 'gympool' && (
        <div className="space-y-3">
          <div className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#2DD4BF]" /> Gym Pool • IronPulse Andheri
                </h2>
                <p className="text-[11px] text-slate-400">
                  18+ verified gym members • Peer help, never medical advice
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-[#7DD3FC]" />
            </div>

            <div className="flex gap-1.5">
              {['All', 'Happy to Help', 'Same Gender'].map((f) => (
                <button
                  key={f}
                  onClick={() => setPoolFilter(f)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                    poolFilter === f
                      ? 'bg-[#2DD4BF]/20 text-[#2DD4BF] border-[#2DD4BF]/40'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredPool.map((member) => {
                const requested = requestedIds.includes(member.id);
                return (
                  <div
                    key={member.id}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#2DD4BF] flex items-center justify-center text-xs font-bold text-[#0A0D16]">
                          {member.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white">{member.name}</span>
                            {member.goodSpotterCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#FDBA74]/20 text-[#FDBA74] text-[9px] font-bold">
                                Good Spotter ({member.goodSpotterCount})
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400">{member.stage}</p>
                        </div>
                      </div>

                      {member.happyToHelp && (
                        <button
                          onClick={() =>
                            setRequestedIds((prev) =>
                              prev.includes(member.id) ? prev : [...prev, member.id]
                            )
                          }
                          disabled={requested}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition ${
                            requested
                              ? 'bg-[#2DD4BF]/20 text-[#2DD4BF]'
                              : 'bg-white/12 hover:bg-white/20 text-white'
                          }`}
                        >
                          {requested ? 'Ping Sent ✓' : 'Show me machine?'}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {member.specialties.map((sp) => (
                        <span
                          key={sp}
                          className="px-2 py-0.5 rounded-full bg-white/6 text-[10px] text-slate-300"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: SOLO MASCOT & JOURNAL */}
      {subTab === 'journal' && (
        <div className="space-y-3">
          <div className="glass-card-elevated rounded-3xl p-4 flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2DD4BF]/30 to-[#A78BFA]/30 border border-[#2DD4BF]/40 flex items-center justify-center text-2xl animate-pulse-glow shrink-0">
              🦊
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-white">Volt (Solo Buddy Mascot)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2DD4BF]/20 text-[#2DD4BF] font-bold">
                  Stage 3 Aura
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                “You beat last week’s consistency by +1 session. Keep your shoulders relaxed on Cable Fly!”
              </p>
            </div>
          </div>

          <form onSubmit={handleJournalSubmit} className="glass-card rounded-3xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#A78BFA]" /> Quick Training Journal
              </span>
              <div className="flex gap-1">
                {['Win', 'Note', 'Niggle'].map((jt) => (
                  <button
                    type="button"
                    key={jt}
                    onClick={() => setJournalType(jt)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      journalType === jt ? 'bg-[#A78BFA] text-[#0A0D16]' : 'bg-white/8 text-slate-300'
                    }`}
                  >
                    {jt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                placeholder="Log a small win, form cue, or shoulder niggle..."
                className="flex-1 px-3 py-2 rounded-2xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#2DD4BF]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-2xl bg-[#2DD4BF] text-[#0A0D16] text-xs font-bold"
              >
                Add
              </button>
            </div>

            <div className="space-y-1.5 pt-2">
              {journalEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-2xl bg-white/5 border border-white/8 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-bold text-[#FDBA74] mr-1.5">
                        [{entry.type}]
                      </span>
                      <span className="text-xs text-slate-200">{entry.text}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">{entry.date}</span>
                </div>
              ))}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
