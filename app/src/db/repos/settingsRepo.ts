import { getDb } from '../database';
import { AppSettings, WeightUnit } from '../../types/models';

const DEFAULTS: AppSettings = {
  unit: 'kg',
  weeklyGoal: 3,
  lightSession: false,
  activePlaceId: 'place-local-gym',
  restDefaultSec: 75,
  screenFlash: true,
};

export const settingsRepo = {
  async getAll(): Promise<AppSettings> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT key, value FROM settings');
    const map = new Map((rows as any[]).map((r) => [r.key, r.value]));
    return {
      unit: ((map.get('unit') as WeightUnit) || DEFAULTS.unit),
      weeklyGoal: Number(map.get('weeklyGoal') ?? DEFAULTS.weeklyGoal),
      lightSession: map.get('lightSession') === '1',
      activePlaceId: map.get('activePlaceId') || DEFAULTS.activePlaceId,
      restDefaultSec: Number(map.get('restDefaultSec') ?? DEFAULTS.restDefaultSec),
      screenFlash: map.get('screenFlash') !== '0',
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
