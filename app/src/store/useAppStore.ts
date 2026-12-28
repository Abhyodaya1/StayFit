import { create } from 'zustand';
import {
  AppearancePrefs,
  AppSettings,
  CrewMemberRow,
  Exercise,
  GymPlace,
  GymPoolMemberRow,
  PulseAudience,
  PulseCommentRow,
  PulsePostRow,
  PulseReaction,
  ReadinessMode,
  Routine,
  SetKind,
  TargetRow,
  WorkoutSessionRow,
} from '../types/models';
import { ensureSeeded } from '../db/seed';
import {
  computeOneRm,
  crewRepo,
  DEFAULT_APPEARANCE,
  placeRepo,
  routineRepo,
  settingsRepo,
  workoutRepo,
} from '../db/repos';
import { calculateNextElo } from '../utils/elo';
import { CREW_JAMS_PLAYLIST } from '../services/music';

export interface LiveSetState {
  setNum: number;
  kind: SetKind;
  weightKg: number;
  reps: number;
  leftReps: number | null;
  rightReps: number | null;
  isUnilateral: boolean;
  rpe: number | null;
  done: boolean;
  half: boolean;
}

export interface LiveExerciseState {
  exercise: Exercise;
  sets: LiveSetState[];
  restSec: number;
  swappedFrom?: string;
}

export interface LiveSessionState {
  title: string;
  routineId: string | null;
  startedAt: number;
  currentIndex: number;
  exercises: LiveExerciseState[];
}

interface AppState {
  ready: boolean;
  settings: AppSettings;
  appearance: AppearancePrefs;
  places: GymPlace[];
  activePlace: GymPlace | null;
  routines: Routine[];
  recentSessions: WorkoutSessionRow[];
  weeklyDoneCount: number;
  crew: CrewMemberRow[];
  pulsePosts: PulsePostRow[];
  pulseComments: PulseCommentRow[];
  targets: TargetRow[];
  gymPool: GymPoolMemberRow[];
  jamIdx: number;
  jamPlaying: boolean;
  scannedGear: string[];
  liveSession: LiveSessionState | null;
  yokeToast: { message: string; xp: number } | null;

  initApp: () => Promise<void>;
  refreshData: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => Promise<void>;
  setReadiness: (mode: ReadinessMode) => Promise<void>;
  saveAppearance: (prefs: AppearancePrefs) => Promise<void>;
  resetAppearance: () => Promise<void>;

  setActivePlace: (id: string) => Promise<void>;
  togglePlaceEquipment: (placeId: string, eq: string) => Promise<void>;

  cheerMember: (id: string) => Promise<void>;
  cheerAllCrew: () => Promise<void>;
  sendCrewNote: (memberId: string, noteText: string) => Promise<void>;
  saveRoutine: (
    name: string,
    muscles: string[],
    exerciseIds: string[],
    dayOfWeek?: number | null
  ) => Promise<void>;
  triggerYoke: (label: string, xpGain?: number) => Promise<void>;
  clearYokeToast: () => void;
  awardXp: (xpGain: number) => Promise<void>;

  toggleJamPlay: () => void;
  nextJam: () => void;

  setScannedGear: (gear: string[]) => void;

  addPulsePost: (post: {
    audience: PulseAudience;
    kind: 'feed' | 'reel';
    tag: string;
    caption: string;
    mediaKey: string | null;
  }) => Promise<void>;
  togglePulseReaction: (postId: string, reaction: PulseReaction) => Promise<void>;
  toggleSavePulsePost: (postId: string) => Promise<void>;
  addPulseComment: (postId: string, text: string) => Promise<void>;

  addTarget: (title: string, currentVal: number, targetVal: number, unit: string) => Promise<void>;
  toggleTargetAchieved: (id: string) => Promise<void>;
  togglePoolConnect: (id: string) => Promise<void>;

  startLiveSession: (title: string, exercises: Exercise[], routineId?: string | null) => void;
  updateLiveSet: (exIdx: number, setIdx: number, patch: Partial<LiveSetState>) => void;
  addLiveSet: (exIdx: number) => void;
  swapLiveExercise: (exIdx: number, replacement: Exercise) => void;
  setLiveIndex: (idx: number) => void;
  finishLiveSession: (durationSec: number) => Promise<WorkoutSessionRow | null>;
  discardLiveSession: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  unit: 'kg',
  weeklyGoal: 3,
  lightSession: false,
  activePlaceId: 'place-local-gym',
  restDefaultSec: 75,
  screenFlash: true,
  readiness: 'maintain',
  goalMode: 'maintain',
  elo: 1240,
  eloDelta: 30,
  streakDays: 14,
  xp: 1420,
  shareJamWithCrew: true,
  userAlias: 'Jordan Vance',
  userHandle: '@jvance',
  userTag: 'Locked In',
};

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  settings: DEFAULT_SETTINGS,
  appearance: DEFAULT_APPEARANCE,
  places: [],
  activePlace: null,
  routines: [],
  recentSessions: [],
  weeklyDoneCount: 0,
  crew: [],
  pulsePosts: [],
  pulseComments: [],
  targets: [],
  gymPool: [],
  jamIdx: 0,
  jamPlaying: true,
  scannedGear: [],
  liveSession: null,
  yokeToast: null,

  initApp: async () => {
    await ensureSeeded(false);
    await get().refreshData();
    set({ ready: true });
  },

  refreshData: async () => {
    const [
      settings,
      appearance,
      places,
      routines,
      recentSessions,
      weeklyDoneCount,
      crew,
      pulsePosts,
      pulseComments,
      targets,
      gymPool,
    ] = await Promise.all([
      settingsRepo.getAll(),
      crewRepo.getAppearance(),
      placeRepo.getAll(),
      routineRepo.getAll(),
      workoutRepo.getSessions(30),
      workoutRepo.getWeeklyCount(),
      crewRepo.getCrew(),
      crewRepo.getPulsePosts(),
      crewRepo.getComments(),
      crewRepo.getTargets(),
      crewRepo.getGymPool(),
    ]);
    const activePlace = places.find((p) => p.isActive) || places[0] || null;
    set({
      settings,
      appearance,
      places,
      activePlace,
      routines,
      recentSessions,
      weeklyDoneCount,
      crew,
      pulsePosts,
      pulseComments,
      targets,
      gymPool,
    });
  },

  resetDemoData: async () => {
    await ensureSeeded(true);
    await get().refreshData();
  },

  updateSetting: async (key, val) => {
    await settingsRepo.set(key, val);
    set((s) => ({ settings: { ...s.settings, [key]: val } }));
  },

  setReadiness: async (mode) => {
    const isLight = mode === 'protect';
    await settingsRepo.set('readiness', mode);
    await settingsRepo.set('lightSession', isLight);
    set((s) => ({ settings: { ...s.settings, readiness: mode, lightSession: isLight } }));
  },

  saveAppearance: async (prefs) => {
    await crewRepo.saveAppearance(prefs);
    set({ appearance: prefs });
  },

  resetAppearance: async () => {
    await crewRepo.saveAppearance(DEFAULT_APPEARANCE);
    set({ appearance: DEFAULT_APPEARANCE });
  },

  setActivePlace: async (id) => {
    await placeRepo.setActive(id);
    await settingsRepo.set('activePlaceId', id);
    await get().refreshData();
  },

  togglePlaceEquipment: async (placeId, eq) => {
    await placeRepo.toggleEquipment(placeId, eq);
    await get().refreshData();
  },

  cheerMember: async (id) => {
    const member = get().crew.find((m) => m.id === id);
    if (member?.cheered) {
      set({
        yokeToast: {
          message: `Already pushed ${member.name} today (1/day limit)`,
          xp: 0,
        },
      });
      return;
    }
    await crewRepo.cheerMember(id);
    const nextXp = get().settings.xp + 15;
    await settingsRepo.set('xp', nextXp);
    set({
      yokeToast: {
        message: `Pushed ${member?.name || 'Crew'}!`,
        xp: 15,
      },
    });
    await get().refreshData();
  },

  cheerAllCrew: async () => {
    const unpushed = get().crew.filter((m) => !m.cheered);
    if (unpushed.length === 0) {
      set({
        yokeToast: {
          message: 'Already pushed everyone today (1/day limit)',
          xp: 0,
        },
      });
      return;
    }
    await crewRepo.cheerAll();
    const nextXp = get().settings.xp + 25;
    await settingsRepo.set('xp', nextXp);
    set({
      yokeToast: {
        message: `Pushed ${unpushed.length} Crew members!`,
        xp: 25,
      },
    });
    await get().refreshData();
  },

  sendCrewNote: async (memberId, noteText) => {
    const member = get().crew.find((m) => m.id === memberId);
    set((s) => ({
      crew: s.crew.map((m) => (m.id === memberId ? { ...m, note: noteText } : m)),
      yokeToast: {
        message: `Note sent to ${member?.name || 'Crew'}: "${noteText}"`,
        xp: 10,
      },
    }));
    const nextXp = get().settings.xp + 10;
    await settingsRepo.set('xp', nextXp);
  },

  saveRoutine: async (name, muscles, exerciseIds, dayOfWeek = null) => {
    await routineRepo.save({
      id: `rt-${Date.now()}`,
      name,
      muscles,
      exerciseIds,
      dayOfWeek,
      isRotation: false,
    });
    await get().refreshData();
  },

  triggerYoke: async (label, xpGain = 15) => {
    const nextXp = get().settings.xp + xpGain;
    await settingsRepo.set('xp', nextXp);
    set({
      settings: { ...get().settings, xp: nextXp },
      yokeToast: { message: label, xp: xpGain },
    });
  },

  clearYokeToast: () => set({ yokeToast: null }),

  awardXp: async (xpGain) => {
    const nextXp = get().settings.xp + xpGain;
    await settingsRepo.set('xp', nextXp);
    set({ settings: { ...get().settings, xp: nextXp } });
  },

  toggleJamPlay: () => set((s) => ({ jamPlaying: !s.jamPlaying })),
  nextJam: () => set((s) => ({ jamIdx: (s.jamIdx + 1) % CREW_JAMS_PLAYLIST.length })),

  setScannedGear: (scannedGear) => set({ scannedGear }),

  addPulsePost: async (post) => {
    const { settings, activePlace } = get();
    await crewRepo.addPulsePost({
      authorAlias: post.audience === 'Anonymous' ? 'Anonymous' : settings.userAlias,
      avatarKey: post.audience === 'Anonymous' ? 'anon' : 'maya',
      audience: post.audience,
      kind: post.kind,
      tag: post.tag,
      caption: post.caption,
      mediaKey: post.mediaKey,
      placeName: activePlace?.name || 'Local Gym',
      timeAgo: 'Just now',
    });
    await get().refreshData();
  },

  togglePulseReaction: async (postId, reaction) => {
    const existing = get().pulsePosts.find((p) => p.id === postId);
    const next = existing?.userReaction === reaction ? null : reaction;
    await crewRepo.setReaction(postId, next);
    set((s) => ({
      pulsePosts: s.pulsePosts.map((p) => (p.id === postId ? { ...p, userReaction: next } : p)),
    }));
  },

  toggleSavePulsePost: async (postId) => {
    await crewRepo.toggleSavePost(postId);
    set((s) => ({
      pulsePosts: s.pulsePosts.map((p) => (p.id === postId ? { ...p, isSaved: !p.isSaved } : p)),
    }));
  },

  addPulseComment: async (postId, text) => {
    await crewRepo.addComment(postId, get().settings.userAlias, text);
    await get().refreshData();
  },

  addTarget: async (title, currentVal, targetVal, unit) => {
    await crewRepo.addTarget(title, currentVal, targetVal, unit);
    await get().refreshData();
  },

  toggleTargetAchieved: async (id) => {
    await crewRepo.toggleTargetAchieved(id);
    await get().refreshData();
  },

  togglePoolConnect: async (id) => {
    await crewRepo.togglePoolConnect(id);
    await get().refreshData();
  },

  startLiveSession: (title, exercises, routineId = null) => {
    const { settings } = get();
    const setCount = settings.lightSession ? 2 : 3;
    set({
      liveSession: {
        title,
        routineId,
        startedAt: Date.now(),
        currentIndex: 0,
        exercises: exercises.map((ex) => ({
          exercise: ex,
          restSec: settings.restDefaultSec || 75,
          sets: Array.from({ length: setCount }, (_, i) => ({
            setNum: i + 1,
            kind: 'normal',
            weightKg: ex.equipment.toLowerCase() === 'bodyweight' ? 0 : 15,
            reps: 10,
            leftReps: null,
            rightReps: null,
            isUnilateral: false,
            rpe: 8,
            done: false,
            half: false,
          })),
        })),
      },
    });
  },

  updateLiveSet: (exIdx, setIdx, patch) => {
    set((s) => {
      if (!s.liveSession) return s;
      const nextEx = [...s.liveSession.exercises];
      const cur = nextEx[exIdx];
      if (!cur) return s;
      nextEx[exIdx] = {
        ...cur,
        sets: cur.sets.map((st, i) => (i === setIdx ? { ...st, ...patch } : st)),
      };
      return { liveSession: { ...s.liveSession, exercises: nextEx } };
    });
  },

  addLiveSet: (exIdx) => {
    set((s) => {
      if (!s.liveSession) return s;
      const nextEx = [...s.liveSession.exercises];
      const cur = nextEx[exIdx];
      if (!cur) return s;
      const last = cur.sets[cur.sets.length - 1];
      nextEx[exIdx] = {
        ...cur,
        sets: [
          ...cur.sets,
          {
            setNum: cur.sets.length + 1,
            kind: 'normal',
            weightKg: last?.weightKg ?? 15,
            reps: last?.reps ?? 10,
            leftReps: last?.isUnilateral ? (last.leftReps ?? 10) : null,
            rightReps: last?.isUnilateral ? (last.rightReps ?? 10) : null,
            isUnilateral: last?.isUnilateral ?? false,
            rpe: last?.rpe ?? 8,
            done: false,
            half: false,
          },
        ],
      };
      return { liveSession: { ...s.liveSession, exercises: nextEx } };
    });
  },

  swapLiveExercise: (exIdx, replacement) => {
    set((s) => {
      if (!s.liveSession) return s;
      const nextEx = [...s.liveSession.exercises];
      const cur = nextEx[exIdx];
      if (!cur) return s;
      nextEx[exIdx] = {
        ...cur,
        exercise: replacement,
        swappedFrom: cur.swappedFrom ?? cur.exercise.id,
      };
      return { liveSession: { ...s.liveSession, exercises: nextEx } };
    });
  },

  setLiveIndex: (currentIndex) => {
    set((s) => (s.liveSession ? { liveSession: { ...s.liveSession, currentIndex } } : s));
  },

  finishLiveSession: async (durationSec) => {
    const { liveSession, settings, weeklyDoneCount, refreshData } = get();
    if (!liveSession) return null;

    let totalVolumeKg = 0;
    let setsCompleted = 0;
    const setRows: any[] = [];

    for (const item of liveSession.exercises) {
      for (const st of item.sets) {
        if (!st.done) continue;
        const effectiveReps = st.isUnilateral
          ? (st.leftReps ?? st.reps) + (st.rightReps ?? st.reps)
          : st.reps;
        const vol = st.kind === 'warmup' ? 0 : st.weightKg * effectiveReps;
        totalVolumeKg += vol;
        setsCompleted += 1;
        setRows.push({
          exerciseId: item.exercise.id,
          exerciseName: item.exercise.name,
          primaryMuscle: item.exercise.primary,
          setNum: st.setNum,
          kind: st.kind,
          weightKg: st.weightKg,
          reps: st.reps,
          leftReps: st.isUnilateral ? (st.leftReps ?? st.reps) : null,
          rightReps: st.isUnilateral ? (st.rightReps ?? st.reps) : null,
          rpe: st.rpe,
          oneRm: computeOneRm(st.weightKg, st.reps, st.kind, st.rpe),
        });
      }
    }

    const dateIso = new Date().toISOString();
    const sessionId = await workoutRepo.saveSession(
      {
        title: liveSession.title,
        dateIso,
        durationSec,
        totalVolumeKg: Math.round(totalVolumeKg),
        setsCompleted,
        isLight: settings.lightSession,
        routineId: liveSession.routineId,
      },
      setRows
    );

    const { nextElo, delta } = calculateNextElo(settings.elo, {
      sessionsThisWeek: weeklyDoneCount + 1,
      weeklyGoal: settings.weeklyGoal,
      plannedBreak: settings.readiness === 'protect',
      prHit: setsCompleted >= 3,
    });
    await settingsRepo.set('elo', nextElo);
    await settingsRepo.set('eloDelta', settings.eloDelta + delta);
    await settingsRepo.set('xp', settings.xp + 60);

    set({ liveSession: null });
    await refreshData();
    return {
      id: sessionId,
      title: liveSession.title,
      dateIso,
      durationSec,
      totalVolumeKg: Math.round(totalVolumeKg),
      setsCompleted,
      isLight: settings.lightSession,
      routineId: liveSession.routineId,
    };
  },

  discardLiveSession: () => set({ liveSession: null }),
}));
