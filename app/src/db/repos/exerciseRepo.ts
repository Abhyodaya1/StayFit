import { getDb } from '../database';
import { Exercise } from '../../types/models';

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
    const db = await getDb();
    const rows = await db.getAllAsync(
      'SELECT * FROM exercises ORDER BY is_favorite DESC, name ASC LIMIT ?',
      [limit]
    );
    return rows.map(mapRow);
  },

  async search(query: string, muscle?: string, equipmentList?: string[]): Promise<Exercise[]> {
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
    return results;
  },

  async getById(id: string): Promise<Exercise | null> {
    const db = await getDb();
    const row = await db.getFirstAsync('SELECT * FROM exercises WHERE id = ?', [id]);
    return row ? mapRow(row) : null;
  },

  async getByIds(ids: string[]): Promise<Exercise[]> {
    if (ids.length === 0) return [];
    const db = await getDb();
    const placeholders = ids.map(() => '?').join(',');
    const rows = await db.getAllAsync(
      `SELECT * FROM exercises WHERE id IN (${placeholders})`,
      ids
    );
    const map = new Map(rows.map((r: any) => [r.id, mapRow(r)]));
    return ids.map((id) => map.get(id)).filter((x): x is Exercise => Boolean(x));
  },

  async toggleFavorite(id: string): Promise<boolean> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT is_favorite FROM exercises WHERE id = ?', [id]);
    const next = row && row.is_favorite ? 0 : 1;
    await db.runAsync('UPDATE exercises SET is_favorite = ? WHERE id = ?', [next, id]);
    return Boolean(next);
  },

  async createCustom(ex: Omit<Exercise, 'isFavorite' | 'isCustom'>): Promise<void> {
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
