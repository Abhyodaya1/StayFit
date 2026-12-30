import { getDb } from '../database';
import { Exercise } from '../../types/models';

const MAX_QUERY_CACHE = 40;
const queryCache = new Map<string, Exercise[]>();
const singleCache = new Map<string, Exercise>();

function setQueryCache(key: string, val: Exercise[]) {
  if (queryCache.has(key)) queryCache.delete(key);
  queryCache.set(key, val);
  if (queryCache.size > MAX_QUERY_CACHE) {
    const oldest = queryCache.keys().next().value;
    if (oldest) queryCache.delete(oldest);
  }
}

function invalidateExerciseCaches() {
  queryCache.clear();
  singleCache.clear();
}

function mapRow(row: any): Exercise {
  return {
    id: row.id,
    name: row.name,
    primary: row.primary_muscle,
    secondary: JSON.parse(row.secondary_json || '[]'),
    equipment: row.equipment,
    difficulty: row.difficulty,
    art: row.art || '',
    steps: JSON.parse(row.steps_json || '[]'),
    isFavorite: Boolean(row.is_favorite),
    isCustom: Boolean(row.is_custom),
  };
}

export const exerciseRepo = {
  async getAll(limit = 500): Promise<Exercise[]> {
    const key = `all:${limit}`;
    const hit = queryCache.get(key);
    if (hit) return hit;
    const db = await getDb();
    const rows = await db.getAllAsync(
      'SELECT * FROM exercises ORDER BY is_favorite DESC, name ASC LIMIT ?',
      [limit]
    );
    const mapped = rows.map(mapRow);
    setQueryCache(key, mapped);
    return mapped;
  },

  async search(query: string, muscle?: string, equipmentList?: string[]): Promise<Exercise[]> {
    const equipKey = (equipmentList || []).slice().sort().join(',');
    const cacheKey = `search:${query.trim().toLowerCase()}|${muscle || ''}|${equipKey}`;
    const hit = queryCache.get(cacheKey);
    if (hit) return hit;

    const db = await getDb();
    const q = `%${query.trim().toLowerCase()}%`;
    let sql = 'SELECT * FROM exercises WHERE (LOWER(name) LIKE ? OR LOWER(equipment) LIKE ?)';
    const params: any[] = [q, q];

    if (muscle && muscle !== 'All') {
      sql += ' AND (LOWER(primary_muscle) LIKE ? OR LOWER(secondary_json) LIKE ?)';
      const m = `%${muscle.toLowerCase()}%`;
      params.push(m, m);
    }

    const rows = await db.getAllAsync(sql + ' ORDER BY is_favorite DESC, name ASC LIMIT 120', params);
    let results = rows.map(mapRow);

    if (equipmentList && equipmentList.length > 0) {
      const allowed = new Set(equipmentList.map((e) => e.toLowerCase()));
      results = results.filter(
        (ex) => allowed.has(ex.equipment.toLowerCase()) || ex.equipment.toLowerCase() === 'bodyweight'
      );
    }
    setQueryCache(cacheKey, results);
    return results;
  },

  async getById(id: string): Promise<Exercise | null> {
    const cached = singleCache.get(id);
    if (cached) return cached;
    const db = await getDb();
    const row = await db.getFirstAsync('SELECT * FROM exercises WHERE id = ?', [id]);
    const ex = row ? mapRow(row) : null;
    if (ex) singleCache.set(id, ex);
    return ex;
  },

  async getByIds(ids: string[]): Promise<Exercise[]> {
    if (ids.length === 0) return [];
    if (ids.every((id) => singleCache.has(id))) {
      return ids.map((id) => singleCache.get(id)!);
    }
    const db = await getDb();
    const placeholders = ids.map(() => '?').join(',');
    const rows = await db.getAllAsync(
      `SELECT * FROM exercises WHERE id IN (${placeholders})`,
      ids
    );
    const map = new Map(rows.map((r: any) => [r.id, mapRow(r)]));
    map.forEach((v, k) => singleCache.set(k, v));
    return ids.map((id) => map.get(id)).filter((x): x is Exercise => Boolean(x));
  },

  async toggleFavorite(id: string): Promise<boolean> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT is_favorite FROM exercises WHERE id = ?', [id]);
    const next = row && row.is_favorite ? 0 : 1;
    await db.runAsync('UPDATE exercises SET is_favorite = ? WHERE id = ?', [next, id]);
    invalidateExerciseCaches();
    return Boolean(next);
  },

  async createCustom(ex: Omit<Exercise, 'isFavorite' | 'isCustom'>): Promise<void> {
    invalidateExerciseCaches();
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO exercises (id, name, primary_muscle, secondary_json, equipment, difficulty, art, steps_json, is_favorite, is_custom)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`,
      [
        ex.id,
        ex.name,
        ex.primary,
        JSON.stringify(ex.secondary),
        ex.equipment,
        ex.difficulty,
        ex.art,
        JSON.stringify(ex.steps),
      ]
    );
  },
};
