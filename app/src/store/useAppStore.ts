import { create } from 'zustand';
import {
  AppSettings,
  Exercise,
  GymPlace,
  Routine,
  SetKind,
  WorkoutSessionRow,
} from '../types/models';
import { ensureSeeded } from '../db/seed';
import {
  computeOneRm,
  placeRepo,
  routineRepo,
  settingsRepo,
  workoutRepo,
} from '../db/repos';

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
  half: boolean; // left done, right pending for unilateral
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
  places: GymPlace[];
  activePlace: GymPlace | null;
  routines: Routine[];
  recentSessions: WorkoutSessionRow[];
  weeklyDoneCount: number;
  liveSession: LiveSessionState | null;

  initApp: () => Promise<void>;
  refreshData: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => Promise<void>;
  setActivePlace: (id: string) => Promise<void>;
  togglePlaceEquipment: (placeId: string, eq: string) => Promise<void>;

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
};

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  settings: DEFAULT_SETTINGS,
  places: [],
  activePlace: null,
  routines: [],
  recentSessions: [],
  weeklyDoneCount: 0,
  liveSession: null,

  initApp: async () => {
    await ensureSeeded(false);
    await get().refreshData();
    set({ ready: true });
  },

  refreshData: async () => {
    const [settings, places, routines, recentSessions, weeklyDoneCount] = await Promise.all([
      settingsRepo.getAll(),
      placeRepo.getAll(),
      routineRepo.getAll(),
      workoutRepo.getSessions(30),
      workoutRepo.getWeeklyCount(),
    ]);
    const activePlace = places.find((p) => p.isActive) || places[0] || null;
    set({ settings, places, activePlace, routines, recentSessions, weeklyDoneCount });
  },

  resetDemoData: async () => {
    await ensureSeeded(true);
    await get().refreshData();
  },

  updateSetting: async (key, val) => {
    await settingsRepo.set(key, val);
    set((s) => ({ settings: { ...s.settings, [key]: val } }));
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
    const { liveSession, settings, refreshData } = get();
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
