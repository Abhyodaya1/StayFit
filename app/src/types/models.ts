export type SetKind = 'normal' | 'warmup' | 'drop' | 'failure' | 'restPause' | 'cluster';
export type NoteKind = 'note' | 'plan' | 'done' | 'pain';
export type ProgressKind = 'manual' | 'linear' | 'double' | 'volume';
export type WeightUnit = 'kg' | 'lb';

export interface Exercise {
  id: string;
  name: string;
  primary: string;
  secondary: string[];
  equipment: string;
  difficulty: string;
  art: string;
  steps: string[];
  isFavorite: boolean;
  isCustom: boolean;
}

export interface GymPlace {
  id: string;
  name: string;
  subtitle: string;
  equipment: string[];
  barWeight: number;
  plates: Record<string, number>;
  isActive: boolean;
}

export interface Routine {
  id: string;
  name: string;
  muscles: string[];
  exerciseIds: string[];
  dayOfWeek: number | null; // 0=Mon..6=Sun
  isRotation: boolean;
}

export interface WorkoutSessionRow {
  id: string;
  title: string;
  dateIso: string;
  durationSec: number;
  totalVolumeKg: number;
  setsCompleted: number;
  isLight: boolean;
  routineId: string | null;
}

export interface WorkoutSetRow {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
  primaryMuscle: string;
  setNum: number;
  kind: SetKind;
  weightKg: number;
  reps: number;
  leftReps: number | null;
  rightReps: number | null;
  rpe: number | null;
  oneRm: number;
}

export interface BodyMeasureRow {
  id: string;
  dateIso: string;
  key: string; // 'weight' | 'waist' | 'chest' | 'arm' | 'thigh' | etc.
  value: number;
  leftValue: number | null;
  rightValue: number | null;
  note: string;
}

export interface JournalNoteRow {
  id: string;
  dateIso: string;
  kind: NoteKind;
  title: string;
  body: string;
  exerciseId: string | null;
  pinned: boolean;
}

export interface AppSettings {
  unit: WeightUnit;
  weeklyGoal: number;
  lightSession: boolean;
  activePlaceId: string;
  restDefaultSec: number;
  screenFlash: boolean;
}
