export type SetKind = 'normal' | 'warmup' | 'drop' | 'failure' | 'restPause' | 'cluster';
export type NoteKind = 'note' | 'plan' | 'done' | 'pain';
export type ProgressKind = 'manual' | 'linear' | 'double' | 'volume';
export type WeightUnit = 'kg' | 'lb';
export type ReadinessMode = 'protect' | 'maintain' | 'progress';
export type GoalMode = 'cut' | 'bulk' | 'maintain' | 'protect';
export type PulseAudience = 'Anonymous' | 'Crew' | 'My Gym' | 'Everyone';
export type PulseReaction = 'Respect' | 'Inspired' | 'Felt that';
export type TodayBlockId = 'elo_pill' | 'session_hero' | 'readiness_pill' | 'crew_strip' | 'music_strip';
export type FontChoice =
  | 'Inter'
  | 'Space Grotesk'
  | 'Plus Jakarta Sans'
  | 'JetBrains Mono'
  | 'DM Sans'
  | 'Poppins'
  | 'Nunito'
  | 'Rubik'
  | 'Oswald'
  | 'Russo One';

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
  dayOfWeek: number | null;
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
  key: string;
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

export interface CrewMemberRow {
  id: string;
  name: string;
  avatarKey: string;
  sessionsDone: number;
  weeklyGoal: number;
  cheered: boolean;
  note: string;
}

export interface PulsePostRow {
  id: string;
  authorAlias: string;
  avatarKey: string;
  audience: PulseAudience;
  kind: 'feed' | 'reel';
  tag: string;
  caption: string;
  mediaKey: string | null;
  placeName: string;
  timeAgo: string;
  userReaction: PulseReaction | null;
  isSaved: boolean;
  isMine: boolean;
}

export interface PulseCommentRow {
  id: string;
  postId: string;
  authorAlias: string;
  text: string;
  timeAgo: string;
}

export interface TargetRow {
  id: string;
  title: string;
  currentVal: number;
  targetVal: number;
  unit: string;
  achieved: boolean;
}

export interface GymPoolMemberRow {
  id: string;
  alias: string;
  experienceTag: string;
  windowLabel: 'Morning' | 'Evening';
  placeId: string;
  connected: boolean;
}

export interface AppearancePrefs {
  preset: 'Lime' | 'Volt' | 'Champagne' | 'Monochrome' | 'Signal Mint' | 'Custom';
  bgColor: string;
  textColor: string;
  accentColor: string;
  limeColor: string;
  orchidColor: string;
  lavenderColor: string;
  deepPurpleColor: string;
  headingFont: FontChoice;
  bodyFont: FontChoice;
  numericFont: FontChoice;
  todayBlocks: { id: TodayBlockId; label: string; visible: boolean }[];
  grindShowAnimation: boolean;
  grindShowTimerBar: boolean;
  grindShowMusicPill: boolean;
  showXpStrip: boolean;
  showStreak: boolean;
  showStickers: boolean;
  showCelebrations: boolean;
  hidePulseTab: boolean;
  hideProgressTab: boolean;
}

export interface AppSettings {
  unit: WeightUnit;
  weeklyGoal: number;
  lightSession: boolean;
  activePlaceId: string;
  restDefaultSec: number;
  screenFlash: boolean;
  readiness: ReadinessMode;
  goalMode: GoalMode;
  elo: number;
  eloDelta: number;
  streakDays: number;
  xp: number;
  shareJamWithCrew: boolean;
  userAlias: string;
  userHandle: string;
  userTag: string;
}
