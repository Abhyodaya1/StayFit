import React, { useState } from 'react';
import {
  Camera,
  Check,
  MapPin,
  Dumbbell,
  Clock,
  Lock,
  Unlock,
  Search,
  Globe,
  AlertTriangle,
  Sparkles,
  X,
  Upload,
  Calendar
} from 'lucide-react';
import { EXERCISES, BODY_PART_OPTIONS } from '../data/exercises';
import {
  MY_PLACES,
  SCAN_SNAPSHOT_PRESETS,
  WEEKLY_ROUTINE_TEMPLATES,
  GEAR_POKEDEX
} from '../data/sampleData';
import ExerciseVisual from './ExerciseVisual';

export default function GearPlansTab({
  selectedPlaceId,
  setSelectedPlaceId,
  onLaunchMappedWorkout
}) {
  const [subTab, setSubTab] = useState('scan'); // 'scan' | 'bodymap' | 'weekly' | 'pokedex'
  const [selectedSnapshots, setSelectedSnapshots] = useState(['snap-chest-bay']);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [confirmedGear, setConfirmedGear] = useState(['dumbbell', 'cable', 'leverage machine']);
  const [splitChoice, setSplitChoice] = useState('Push');

  const [bodySide, setBodySide] = useState('front');
  const [selectedMuscle, setSelectedMuscle] = useState('chest');
  const [durationMin, setDurationMin] = useState(30);
  const [difficulty, setDifficulty] = useState('Beginner');

  const [weeklyDays, setWeeklyDays] = useState(3);
  const [pushForward, setPushForward] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [detailExercise, setDetailExercise] = useState(null);
  const [detailLang, setDetailLang] = useState('en');

  const activePlace = MY_PLACES.find((p) => p.id === selectedPlaceId) || MY_PLACES[0];

  const toggleSnapshot = (snap) => {
    const exists = selectedSnapshots.includes(snap.id);
    const next = exists
      ? selectedSnapshots.filter((id) => id !== snap.id)
      : [...selectedSnapshots, snap.id];
    setSelectedSnapshots(next);

    // Recompute confirmed gear from selected snapshots
    const gearSet = new Set(['body weight']);
    SCAN_SNAPSHOT_PRESETS.filter((s) => next.includes(s.id)).forEach((s) => {
      s.detectedEquipment.forEach((eq) => gearSet.add(eq.tag));
    });
    setConfirmedGear(Array.from(gearSet));
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const mapped = files.map((file, idx) => ({
      id: `up-${Date.now()}-${idx}`,
      name: file.name,
      detected: idx % 2 === 0 ? 'dumbbell' : 'cable'
    }));
    setUploadedPhotos((prev) => [...prev, ...mapped]);
    setConfirmedGear((prev) => Array.from(new Set([...prev, 'dumbbell', 'cable', 'barbell'])));
  };

  const toggleGearChip = (tag) => {
    setConfirmedGear((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Deterministic exercise match for Equipment Scan + Split
  const scannedExercises = EXERCISES.filter(
    (ex) =>
      (ex.split === splitChoice || splitChoice === 'Full Body') &&
      confirmedGear.includes(ex.equipment)
  );
  const fallbackScanned =
    scannedExercises.length > 0
      ? scannedExercises
      : EXERCISES.filter((ex) => ex.equipment === 'body weight');

  // Deterministic match for Body Map
  const bodyMapExercises = EXERCISES.filter(
    (ex) =>
      ex.body_part === selectedMuscle &&
      activePlace.equipment.includes(ex.equipment) &&
      (difficulty === 'Intermediate' || ex.difficulty === 'Beginner')
  );
  const bodyMapDisplay =
    bodyMapExercises.length > 0
      ? bodyMapExercises
      : EXERCISES.filter((ex) => ex.body_part === selectedMuscle);

  const filteredCatalog = EXERCISES.filter(
    (ex) =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.equipment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.body_part.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const weeklyPlan = WEEKLY_ROUTINE_TEMPLATES[weeklyDays];

  return (
    <div className="space-y-4 pb-6">
      {/* Header + My Places Offline Selector */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-white">Gear & Plans</h1>
          <p className="text-xs text-slate-400">1,324-exercise offline engine • EN / हिन्दी</p>
        </div>
        <div className="glass-pill px-2.5 py-1.5 rounded-2xl flex items-center gap-1.5 max-w-[175px]">
          <MapPin className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
          <select
            value={selectedPlaceId}
            onChange={(e) => setSelectedPlaceId(e.target.value)}
            className="bg-transparent text-[11px] font-semibold text-white focus:outline-none truncate"
          >
            {MY_PLACES.map((place) => (
              <option key={place.id} value={place.id} className="bg-[#0A0D16] text-white">
                {place.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'scan', label: '📸 Gym Scan' },
          { id: 'bodymap', label: '🫀 Body Map' },
          { id: 'weekly', label: '📅 Weekly Split' },
          { id: 'pokedex', label: '🎮 Gear & Library' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setSubTab(item.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition ${
              subTab === item.id
                ? 'bg-[#2DD4BF]/20 text-[#2DD4BF] border-[#2DD4BF]/40'
                : 'bg-white/5 text-slate-400 border-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SUBTAB 1: MULTI-SNAPSHOT EQUIPMENT SCANNER */}
      {subTab === 'scan' && (
        <div className="space-y-3">
          <div className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#2DD4BF]" /> Multi-Snapshot Gym Scan
                </h2>
                <p className="text-[11px] text-slate-400">
                  Snap or select areas around your gym to see Equipment at Bay
                </p>
              </div>
              <label className="cursor-pointer px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white flex items-center gap-1">
                <Upload className="w-3 h-3 text-[#2DD4BF]" /> Upload
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Snapshot Preset Cards */}
            <div className="grid grid-cols-1 gap-2">
              {SCAN_SNAPSHOT_PRESETS.map((snap) => {
                const active = selectedSnapshots.includes(snap.id);
                return (
                  <button
                    key={snap.id}
                    onClick={() => toggleSnapshot(snap)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      active
                        ? 'bg-[#2DD4BF]/12 border-[#2DD4BF]/40'
                        : 'bg-white/5 border-white/8 hover:bg-white/8'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{snap.title}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                          active ? 'bg-[#2DD4BF] text-[#0A0D16]' : 'bg-white/10 text-slate-400'
                        }`}
                      >
                        {active ? <Check className="w-3 h-3 stroke-[3]" /> : '+'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{snap.gymZone}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {snap.detectedEquipment.map((eq) => (
                        <span
                          key={eq.label}
                          className="px-2 py-0.5 rounded-full bg-white/8 text-[10px] text-slate-200"
                        >
                          {eq.label} • <span className="text-[#2DD4BF]">{eq.confidence}</span>
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {uploadedPhotos.length > 0 && (
              <div className="p-2.5 rounded-2xl bg-[#A78BFA]/15 border border-[#A78BFA]/30 text-[11px] text-[#E9D5FF]">
                Uploaded {uploadedPhotos.length} custom gym photo(s) — equipment tags added to Bay!
              </div>
            )}

            {/* Confirm Equipment at Bay */}
            <div className="pt-2 border-t border-white/10">
              <div className="text-[11px] font-semibold text-slate-300 mb-2">
                Equipment at Bay (Tap to confirm/adjust):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['dumbbell', 'cable', 'leverage machine', 'barbell', 'body weight'].map((tag) => {
                  const active = confirmedGear.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleGearChip(tag)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize border transition ${
                        active
                          ? 'bg-[#2DD4BF]/20 text-[#2DD4BF] border-[#2DD4BF]/40'
                          : 'bg-white/5 text-slate-400 border-white/10'
                      }`}
                    >
                      {active ? '✓ ' : ''}{tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mapped Split Exercises */}
          <div className="glass-card-elevated rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Mapped to Today’s Split:</span>
              <div className="flex gap-1">
                {['Push', 'Pull', 'Legs', 'Full Body'].map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setSplitChoice(sp)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${
                      splitChoice === sp
                        ? 'bg-[#A78BFA] text-[#0A0D16]'
                        : 'bg-white/8 text-slate-300'
                    }`}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {fallbackScanned.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => setDetailExercise(ex)}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/8 text-left transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ExerciseVisual bodyPart={ex.body_part} equipment={ex.equipment} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{ex.name}</p>
                      <p className="text-[10px] text-slate-400 capitalize">
                        {ex.equipment} • {ex.default_sets}×{ex.default_reps} • How-to + Mistakes
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#2DD4BF] font-semibold shrink-0">Guide →</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => onLaunchMappedWorkout(splitChoice, fallbackScanned)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] text-[#0A0D16] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Start This Mapped {splitChoice} Workout
            </button>
          </div>
        </div>
      )}

      {/* SUBTAB 2: INTERACTIVE ANATOMICAL BODY MAP */}
      {subTab === 'bodymap' && (
        <div className="glass-card rounded-3xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Interactive Muscle Map</h2>
              <p className="text-[11px] text-slate-400">Tap a muscle + time to build a safe session</p>
            </div>
            <div className="flex bg-white/8 rounded-xl p-0.5">
              {['front', 'back'].map((side) => (
                <button
                  key={side}
                  onClick={() => {
                    setBodySide(side);
                    setSelectedMuscle(side === 'back' ? 'back' : 'chest');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize ${
                    bodySide === side ? 'bg-[#2DD4BF] text-[#0A0D16]' : 'text-slate-300'
                  }`}
                >
                  {side}
                </button>
              ))}
            </div>
          </div>

          {/* Clickable SVG Body Silhouette + Muscle Pills */}
          <div className="flex items-center gap-4">
            <div className="w-32 h-44 rounded-2xl bg-[#0D1322]/90 border border-white/10 flex items-center justify-center shrink-0 p-2">
              <svg viewBox="0 0 100 150" className="w-full h-full">
                {/* Head */}
                <circle cx="50" cy="18" r="10" fill="rgba(255,255,255,0.14)" />
                {/* Shoulders */}
                <rect
                  x="22"
                  y="32"
                  width="56"
                  height="14"
                  rx="7"
                  onClick={() => setSelectedMuscle('shoulders')}
                  className="cursor-pointer transition"
                  fill={selectedMuscle === 'shoulders' ? '#7DD3FC' : 'rgba(255,255,255,0.12)'}
                />
                {/* Chest / Back */}
                <rect
                  x="32"
                  y="44"
                  width="36"
                  height="22"
                  rx="5"
                  onClick={() => setSelectedMuscle(bodySide === 'back' ? 'back' : 'chest')}
                  className="cursor-pointer transition"
                  fill={
                    selectedMuscle === 'chest' || selectedMuscle === 'back'
                      ? '#2DD4BF'
                      : 'rgba(255,255,255,0.14)'
                  }
                />
                {/* Arms */}
                <rect
                  x="16"
                  y="46"
                  width="12"
                  height="38"
                  rx="6"
                  onClick={() => setSelectedMuscle('arms')}
                  className="cursor-pointer transition"
                  fill={selectedMuscle === 'arms' ? '#FB7185' : 'rgba(255,255,255,0.12)'}
                />
                <rect
                  x="72"
                  y="46"
                  width="12"
                  height="38"
                  rx="6"
                  onClick={() => setSelectedMuscle('arms')}
                  className="cursor-pointer transition"
                  fill={selectedMuscle === 'arms' ? '#FB7185' : 'rgba(255,255,255,0.12)'}
                />
                {/* Core */}
                <rect
                  x="35"
                  y="68"
                  width="30"
                  height="22"
                  rx="4"
                  onClick={() => setSelectedMuscle('core')}
                  className="cursor-pointer transition"
                  fill={selectedMuscle === 'core' ? '#A78BFA' : 'rgba(255,255,255,0.12)'}
                />
                {/* Legs */}
                <rect
                  x="32"
                  y="92"
                  width="15"
                  height="48"
                  rx="6"
                  onClick={() => setSelectedMuscle('legs')}
                  className="cursor-pointer transition"
                  fill={selectedMuscle === 'legs' ? '#FDBA74' : 'rgba(255,255,255,0.12)'}
                />
                <rect
                  x="53"
                  y="92"
                  width="15"
                  height="48"
                  rx="6"
                  onClick={() => setSelectedMuscle('legs')}
                  className="cursor-pointer transition"
                  fill={selectedMuscle === 'legs' ? '#FDBA74' : 'rgba(255,255,255,0.12)'}
                />
              </svg>
            </div>

            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {BODY_PART_OPTIONS.map((bp) => (
                  <button
                    key={bp.id}
                    onClick={() => setSelectedMuscle(bp.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      selectedMuscle === bp.id
                        ? 'bg-[#2DD4BF]/20 text-[#2DD4BF] border-[#2DD4BF]/40'
                        : 'bg-white/5 text-slate-300 border-white/10'
                    }`}
                  >
                    {bp.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {[15, 30, 45].map((m) => (
                  <button
                    key={m}
                    onClick={() => setDurationMin(m)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono-num font-bold ${
                      durationMin === m ? 'bg-[#A78BFA] text-[#0A0D16]' : 'bg-white/8 text-slate-300'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5">
                {['Beginner', 'Intermediate'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setDifficulty(lvl)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                      difficulty === lvl ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            {bodyMapDisplay.map((ex) => (
              <button
                key={ex.id}
                onClick={() => setDetailExercise(ex)}
                className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/8 text-left"
              >
                <div>
                  <p className="text-xs font-bold text-white">{ex.name}</p>
                  <p className="text-[10px] text-slate-400 capitalize">
                    {ex.equipment} • Easier: {ex.easier_option}
                  </p>
                </div>
                <span className="text-[10px] text-[#2DD4BF] font-semibold">View Form →</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: WEEKLY A/B/C ROUTINE CHART */}
      {subTab === 'weekly' && (
        <div className="glass-card rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#A78BFA]" /> Weekly A/B/C Routine
              </h2>
              <p className="text-[11px] text-slate-400">
                Flexible rotation—missed days push forward, never skipped
              </p>
            </div>
            <div className="flex gap-1">
              {[3, 4].map((d) => (
                <button
                  key={d}
                  onClick={() => setWeeklyDays(d)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                    weeklyDays === d ? 'bg-[#2DD4BF] text-[#0A0D16]' : 'bg-white/8 text-slate-300'
                  }`}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setPushForward(!pushForward)}
            className={`w-full py-2 px-3 rounded-2xl text-[11px] font-semibold border flex items-center justify-between ${
              pushForward
                ? 'bg-[#7DD3FC]/15 border-[#7DD3FC]/40 text-[#7DD3FC]'
                : 'bg-white/5 border-white/10 text-slate-300'
            }`}
          >
            <span>Simulate Missed Day → Push Rotation Forward</span>
            <span>{pushForward ? 'Shifted ✓' : 'Off'}</span>
          </button>

          <div className="space-y-2">
            {weeklyPlan.map((item, idx) => {
              const displayItem =
                pushForward && item.status === 'today'
                  ? { ...item, day: 'Sat', note: 'Pushed forward cleanly' }
                  : item;
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border flex items-center justify-between ${
                    displayItem.status === 'done'
                      ? 'bg-[#2DD4BF]/10 border-[#2DD4BF]/30'
                      : displayItem.status === 'today'
                      ? 'bg-[#A78BFA]/15 border-[#A78BFA]/40'
                      : displayItem.status === 'rest'
                      ? 'bg-[#7DD3FC]/10 border-[#7DD3FC]/25'
                      : 'bg-white/4 border-white/8'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-xs font-bold text-slate-300 w-8">
                      {displayItem.day}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white">{displayItem.title}</p>
                      <p className="text-[10px] text-slate-400">
                        {displayItem.split} • {displayItem.duration}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-300">
                    {displayItem.status === 'done'
                      ? 'Done ✓'
                      : displayItem.status === 'today'
                      ? 'Up Next'
                      : displayItem.status === 'rest'
                      ? 'Rest'
                      : 'Open'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 4: GEAR UNLOCKED POKEDEX + 1,324-EXERCISE LIBRARY */}
      {subTab === 'pokedex' && (
        <div className="space-y-3">
          <div className="glass-card rounded-3xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Dumbbell className="w-4 h-4 text-[#FDBA74]" /> Gear Unlocked (Gym Pokédex)
              </h2>
              <span className="text-[11px] font-mono-num text-[#2DD4BF]">
                {GEAR_POKEDEX.filter((g) => g.unlocked).length}/{GEAR_POKEDEX.length} Unlocked
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {GEAR_POKEDEX.map((gear) => (
                <div
                  key={gear.id}
                  className={`p-3 rounded-2xl border ${
                    gear.unlocked
                      ? 'bg-white/8 border-[#2DD4BF]/30'
                      : 'bg-white/3 border-white/8 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate">{gear.name}</span>
                    {gear.unlocked ? (
                      <Unlock className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] text-[#FDBA74] font-semibold mt-0.5">{gear.mastery}</p>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{gear.howTo}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Searchable Offline Catalog */}
          <div className="glass-card rounded-3xl p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 1,324 offline exercises (e.g., cable, chest)..."
                className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#2DD4BF]"
              />
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
              {filteredCatalog.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => setDetailExercise(ex)}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/8 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ExerciseVisual bodyPart={ex.body_part} equipment={ex.equipment} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{ex.name}</p>
                      <p className="text-[10px] text-slate-400 capitalize">
                        {ex.body_part} • {ex.equipment} • {ex.difficulty}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#2DD4BF] font-semibold">EN/HI →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Exercise Detail & Form Modal (EN / HI + Mistakes + Easier Option) */}
      {detailExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-[410px] glass-card-elevated rounded-3xl p-4 space-y-3 max-h-[88vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setDetailLang(detailLang === 'en' ? 'hi' : 'en')}
                className="glass-pill px-2.5 py-1 rounded-full text-[11px] font-semibold text-white flex items-center gap-1"
              >
                <Globe className="w-3 h-3 text-[#A78BFA]" />
                {detailLang === 'en' ? 'Switch to हिन्दी' : 'Switch to English'}
              </button>
              <button
                onClick={() => setDetailExercise(null)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ExerciseVisual
              bodyPart={detailExercise.body_part}
              equipment={detailExercise.equipment}
              size="lg"
            />

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#2DD4BF]">
                {detailExercise.equipment} • Target: {detailExercise.target}
              </span>
              <h3 className="text-lg font-bold text-white">{detailExercise.name}</h3>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-300">Step-by-Step Form:</div>
              {detailExercise.instructions[detailLang].map((step, i) => (
                <p key={i} className="text-xs text-slate-200 leading-relaxed">
                  <span className="text-[#2DD4BF] font-bold mr-1">{i + 1}.</span>
                  {step}
                </p>
              ))}
            </div>

            <div className="p-3 rounded-2xl bg-[#FDBA74]/10 border border-[#FDBA74]/25 space-y-1">
              <div className="text-[11px] font-bold text-[#FDBA74] flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Common Beginner Mistakes
              </div>
              {detailExercise.mistakes.map((m, i) => (
                <p key={i} className="text-xs text-slate-200">• {m}</p>
              ))}
            </div>

            <div className="p-3 rounded-2xl bg-[#7DD3FC]/10 border border-[#7DD3FC]/25">
              <div className="text-[11px] font-bold text-[#7DD3FC]">Easier Option</div>
              <p className="text-xs text-slate-200 mt-0.5">{detailExercise.easier_option}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
