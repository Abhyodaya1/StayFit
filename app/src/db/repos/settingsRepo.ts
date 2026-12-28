import { getDb } from '../database';
import { AppSettings, GoalMode, ReadinessMode, WeightUnit } from '../../types/models';

const DEFAULTS: AppSettings = {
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

export const settingsRepo = {
  async getAll(): Promise<AppSettings> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT key, value FROM settings');
    const map = new Map((rows as any[]).map((r) => [r.key, r.value]));
    return {
      unit: (map.get('unit') as WeightUnit) || DEFAULTS.unit,
      weeklyGoal: Number(map.get('weeklyGoal') ?? DEFAULTS.weeklyGoal),
      lightSession: map.get('lightSession') === '1',
      activePlaceId: map.get('activePlaceId') || DEFAULTS.activePlaceId,
      restDefaultSec: Number(map.get('restDefaultSec') ?? DEFAULTS.restDefaultSec),
      screenFlash: map.get('screenFlash') !== '0',
      readiness: (map.get('readiness') as ReadinessMode) || DEFAULTS.readiness,
      goalMode: (map.get('goalMode') as GoalMode) || DEFAULTS.goalMode,
      elo: Number(map.get('elo') ?? DEFAULTS.elo),
      eloDelta: Number(map.get('eloDelta') ?? DEFAULTS.eloDelta),
      streakDays: Number(map.get('streakDays') ?? DEFAULTS.streakDays),
      xp: Number(map.get('xp') ?? DEFAULTS.xp),
      shareJamWithCrew: map.get('shareJamWithCrew') !== '0',
      userAlias: map.get('userAlias') || DEFAULTS.userAlias,
      userHandle: map.get('userHandle') || DEFAULTS.userHandle,
      userTag: map.get('userTag') || DEFAULTS.userTag,
    };
  },

  async set(key: keyof AppSettings, value: string | number | boolean): Promise<void> {
    const db = await getDb();
    const strVal = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, strVal]);
  },

  async exportJson(): Promise<string> {
    const db = await getDb();
    const sessions = await db.getAllAsync('SELECT * FROM workout_sessions ORDER BY date_iso DESC');
    const sets = await db.getAllAsync('SELECT * FROM workout_sets');
    const measures = await db.getAllAsync('SELECT * FROM body_measures ORDER BY date_iso DESC');
    const notes = await db.getAllAsync('SELECT * FROM journal_notes ORDER BY date_iso DESC');
    return JSON.stringify(
      { exportedAt: new Date().toISOString(), sessions, sets, measures, notes },
      null,
      2
    );
  },
};
