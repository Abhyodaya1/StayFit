import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  RefreshCw,
  Minus,
  Plus,
  Music2,
  Play,
  Pause,
  SkipForward,
  WifiOff,
  Trophy,
  Share2,
  Globe
} from 'lucide-react';
import ExerciseVisual from './ExerciseVisual';
import { EXERCISES } from '../data/exercises';

export default function ActiveWorkoutModal({
  isOpen,
  onClose,
  workoutExercises,
  onCompleteWorkout,
  currentJam,
  isPlaying,
  setIsPlaying,
  onNextJam
}) {
  const [exercises, setExercises] = useState(workoutExercises);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lang, setLang] = useState('en');
  const [restSeconds, setRestSeconds] = useState(0);
  const [flashScreen, setFlashScreen] = useState(false);
  const [completedSets, setCompletedSets] = useState({});
  const [setValues, setSetValues] = useState({});
  const [finishedSummary, setFinishedSummary] = useState(null);

  useEffect(() => {
    setExercises(workoutExercises);
    setActiveIdx(0);
    setCompletedSets({});
    setFinishedSummary(null);
    const initial = {};
    workoutExercises.forEach((ex) => {
      initial[ex.id] = Array.from({ length: ex.default_sets }, () => ({
        reps: ex.default_reps,
        weight: ex.default_weight
      }));
    });
    setSetValues(initial);
  }, [workoutExercises, isOpen]);

  useEffect(() => {
    if (restSeconds <= 0) return;
    const timer = setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setFlashScreen(true);
          setTimeout(() => setFlashScreen(false), 1600);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [restSeconds]);

  if (!isOpen || exercises.length === 0) return null;

  const current = exercises[activeIdx] || exercises[0];
  const currentSets = setValues[current.id] || [];
  const doneMap = completedSets[current.id] || {};

  const handleToggleSet = (setIndex) => {
    const wasDone = !!doneMap[setIndex];
    setCompletedSets((prev) => ({
      ...prev,
      [current.id]: { ...prev[current.id], [setIndex]: !wasDone }
    }));
    if (!wasDone) {
      setRestSeconds(current.rest_sec);
    }
  };

  const adjustValue = (setIndex, field, delta) => {
    setSetValues((prev) => {
      const list = [...(prev[current.id] || [])];
      const item = { ...list[setIndex] };
      item[field] = Math.max(0, Number((item[field] + delta).toFixed(1)));
      list[setIndex] = item;
      return { ...prev, [current.id]: list };
    });
  };

  const handleSwapExercise = () => {
    const alternatives = EXERCISES.filter(
      (ex) => ex.body_part === current.body_part && ex.id !== current.id
    );
    if (alternatives.length === 0) return;
    const nextAlt = alternatives[Math.floor(Math.random() * alternatives.length)];
    const updated = [...exercises];
    updated[activeIdx] = nextAlt;
    setExercises(updated);
    setSetValues((prev) => ({
      ...prev,
      [nextAlt.id]: Array.from({ length: nextAlt.default_sets }, () => ({
        reps: nextAlt.default_reps,
        weight: nextAlt.default_weight
      }))
    }));
  };

  const totalSetsCompleted = Object.values(completedSets).reduce(
    (acc, map) => acc + Object.values(map).filter(Boolean).length,
    0
  );

  const handleFinish = () => {
    let volumeKg = 0;
    exercises.forEach((ex) => {
      const sets = setValues[ex.id] || [];
      const done = completedSets[ex.id] || {};
      sets.forEach((s, idx) => {
        if (done[idx]) {
          volumeKg += (s.weight || 10) * s.reps;
        }
      });
    });
    const finalVolume = Math.max(volumeKg, 420);
    setFinishedSummary({
      setsCompleted: Math.max(totalSetsCompleted, 3),
      volumeKg: Math.round(finalVolume),
      pointsEarned: 20
    });
  };

  return (
    <div
      className={`fixed inset-0 z-50 obsidian-canvas flex flex-col max-w-[440px] mx-auto border-x border-white/10 ${
        flashScreen ? 'animate-rest-flash' : ''
      }`}
    >
      {/* Distraction-Free Top Bar */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="glass-pill px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#2DD4BF] flex items-center gap-1">
            <WifiOff className="w-3 h-3" /> Active • No Feed
          </span>
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="glass-pill px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-200 flex items-center gap-1"
          >
            <Globe className="w-3 h-3 text-[#A78BFA]" />
            {lang === 'en' ? 'EN' : 'हिन्दी'}
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-slate-300 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Collapsed Crew Jams Music Pill */}
      <div className="px-4 pb-2">
        <div className="glass-pill rounded-2xl px-3 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Music2 className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
            <span className="text-[11px] font-semibold text-white truncate">
              {currentJam.track}
            </span>
            <span className="text-[10px] text-slate-400 shrink-0">• {currentJam.platform}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-6 h-6 rounded-full bg-[#A78BFA] text-[#0A0D16] flex items-center justify-center"
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
            </button>
            <button
              onClick={onNextJam}
              className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center"
            >
              <SkipForward className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {finishedSummary ? (
        <div className="flex-1 px-4 flex flex-col items-center justify-center text-center">
          <div className="glass-card-elevated rounded-3xl p-6 w-full">
            <div className="w-16 h-16 rounded-2xl bg-[#2DD4BF]/20 border border-[#2DD4BF]/40 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-[#2DD4BF]" />
            </div>
            <h2 className="text-2xl font-bold text-white">Session Complete!</h2>
            <p className="text-xs text-slate-300 mt-1">
              Crew Flame updated • Zero-red consistency locked in
            </p>

            <div className="grid grid-cols-3 gap-2 mt-5">
              <div className="glass-pill rounded-2xl p-3">
                <div className="text-[10px] text-slate-400">Sets</div>
                <div className="font-mono-num text-lg font-bold text-white">
                  {finishedSummary.setsCompleted}
                </div>
              </div>
              <div className="glass-pill rounded-2xl p-3">
                <div className="text-[10px] text-slate-400">Volume</div>
                <div className="font-mono-num text-lg font-bold text-[#2DD4BF]">
                  {finishedSummary.volumeKg} kg
                </div>
              </div>
              <div className="glass-pill rounded-2xl p-3">
                <div className="text-[10px] text-slate-400">Points</div>
                <div className="font-mono-num text-lg font-bold text-[#FDBA74]">
                  +{finishedSummary.pointsEarned}
                </div>
              </div>
            </div>

            <button
              onClick={() => onCompleteWorkout(finishedSummary, true)}
              className="mt-5 w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#2DD4BF] to-[#A78BFA] text-[#0A0D16] font-bold text-sm flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Save & Post Win to Trends
            </button>
            <button
              onClick={() => onCompleteWorkout(finishedSummary, false)}
              className="mt-2.5 w-full py-2.5 rounded-2xl bg-white/8 text-slate-300 font-semibold text-xs"
            >
              Done (Keep Private)
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3 no-scrollbar">
          {/* Exercise Stepper Dots */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5 flex-1">
              {exercises.map((ex, i) => (
                <button
                  key={ex.id}
                  onClick={() => setActiveIdx(i)}
                  className={`h-1.5 flex-1 rounded-full transition ${
                    i === activeIdx
                      ? 'bg-[#2DD4BF]'
                      : i < activeIdx
                      ? 'bg-[#2DD4BF]/40'
                      : 'bg-white/15'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono-num text-slate-400">
              {activeIdx + 1}/{exercises.length}
            </span>
          </div>

          {/* Exercise Visual + Title + 1-Tap Swap */}
          <div className="glass-card rounded-3xl p-4">
            <ExerciseVisual bodyPart={current.body_part} equipment={current.equipment} size="lg" />

            <div className="flex items-start justify-between gap-2 mt-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
                  {current.equipment} • {current.target}
                </span>
                <h2 className="text-lg font-bold text-white">{current.name}</h2>
              </div>
              <button
                onClick={handleSwapExercise}
                className="glass-pill px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-[#FDBA74] flex items-center gap-1 shrink-0 hover:bg-white/12"
              >
                <RefreshCw className="w-3 h-3" /> Swap
              </button>
            </div>

            <div className="mt-2.5 p-2.5 rounded-2xl bg-white/5 border border-white/8 text-xs text-slate-300 space-y-1">
              {current.instructions[lang].slice(0, 2).map((step, idx) => (
                <p key={idx} className="leading-snug">
                  <span className="text-[#2DD4BF] font-bold mr-1">{idx + 1}.</span>
                  {step}
                </p>
              ))}
            </div>
          </div>

          {/* Waveform Rest Timer (Visible when active) */}
          {restSeconds > 0 && (
            <div className="glass-card-elevated rounded-2xl p-3 border-[#2DD4BF]/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#2DD4BF] font-bold">
                  Rest Timer
                </span>
                <div className="font-mono-num text-2xl font-bold text-white">
                  0:{restSeconds < 10 ? `0${restSeconds}` : restSeconds}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setRestSeconds((s) => Math.max(5, s - 15))}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 text-xs font-mono-num text-white"
                >
                  -15s
                </button>
                <button
                  onClick={() => setRestSeconds((s) => s + 15)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 text-xs font-mono-num text-white"
                >
                  +15s
                </button>
                <button
                  onClick={() => setRestSeconds(0)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#2DD4BF]/20 text-[#2DD4BF] text-xs font-bold"
                >
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* 1-Tap Set Logging Rows */}
          <div className="glass-card rounded-3xl p-3 space-y-2">
            {currentSets.map((setItem, idx) => {
              const isDone = !!doneMap[idx];
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-2xl border transition ${
                    isDone
                      ? 'bg-[#2DD4BF]/12 border-[#2DD4BF]/40'
                      : 'bg-white/5 border-white/8'
                  }`}
                >
                  <span className="font-mono-num text-xs font-bold text-slate-400 w-7">
                    S{idx + 1}
                  </span>

                  {/* Weight -/+ */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => adjustValue(idx, 'weight', -2.5)}
                      className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono-num text-xs font-bold text-white w-14 text-center">
                      {setItem.weight} kg
                    </span>
                    <button
                      onClick={() => adjustValue(idx, 'weight', 2.5)}
                      className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Reps -/+ */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => adjustValue(idx, 'reps', -1)}
                      className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono-num text-xs font-bold text-white w-12 text-center">
                      {setItem.reps} r
                    </span>
                    <button
                      onClick={() => adjustValue(idx, 'reps', 1)}
                      className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* 1-Tap Check */}
                  <button
                    onClick={() => handleToggleSet(idx)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition ${
                      isDone
                        ? 'bg-[#2DD4BF] text-[#0A0D16] shadow-md shadow-[#2DD4BF]/30'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Exercise Nav */}
      {!finishedSummary && (
        <div className="p-4 border-t border-white/10 bg-[#0A0D16]/85 backdrop-blur-xl flex items-center gap-2">
          <button
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            disabled={activeIdx === 0}
            className="px-4 py-3 rounded-2xl bg-white/8 text-xs font-semibold text-slate-300 disabled:opacity-40"
          >
            Prev
          </button>
          {activeIdx < exercises.length - 1 ? (
            <button
              onClick={() => setActiveIdx((i) => i + 1)}
              className="flex-1 py-3 rounded-2xl bg-white/15 hover:bg-white/20 text-white font-bold text-sm"
            >
              Next Exercise →
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] text-[#0A0D16] font-bold text-sm"
            >
              Finish Workout ✓
            </button>
          )}
        </div>
      )}
    </div>
  );
}
