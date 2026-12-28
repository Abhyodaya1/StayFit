import { getDb } from '../database';
import { Routine } from '../../types/models';

function mapRow(row: any): Routine {
  return {
    id: row.id,
    name: row.name,
    muscles: JSON.parse(row.muscles_json || '[]'),
    exerciseIds: JSON.parse(row.exercise_ids_json || '[]'),
    dayOfWeek: row.day_of_week !== null && row.day_of_week !== undefined ? Number(row.day_of_week) : null,
    isRotation: Boolean(row.is_rotation),
  };
}

export const routineRepo = {
  async getAll(): Promise<Routine[]> {
    const db = await getDb();
    const rows = await db.getAllAsync('SELECT * FROM routines ORDER BY is_rotation DESC, name ASC');
    return rows.map(mapRow);
  },

  async save(routine: Routine): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO routines (id, name, muscles_json, exercise_ids_json, day_of_week, is_rotation)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        routine.id,
        routine.name,
        JSON.stringify(routine.muscles),
        JSON.stringify(routine.exerciseIds),
        routine.dayOfWeek,
        routine.isRotation ? 1 : 0,
      ]
    );
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM routines WHERE id = ?', [id]);
  },
};
