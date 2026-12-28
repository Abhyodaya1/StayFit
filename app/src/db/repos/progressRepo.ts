import { getDb } from '../database';
import { BodyMeasureRow, JournalNoteRow, NoteKind } from '../../types/models';

export const progressRepo = {
  /**
   * Returns 84-day (12-week) boolean activity array (oldest -> today).
   * Zero-Red Rule: unlogged days are false (calm neutral), never red.
   */
  async getHeatmap84Days(): Promise<{ activeDays: number; grid: boolean[] }> {
    const db = await getDb();
    const start = new Date();
    start.setDate(start.getDate() - 83);
    start.setHours(0, 0, 0, 0);

    const rows = await db.getAllAsync(
      'SELECT date_iso FROM workout_sessions WHERE date_iso >= ?',
      [start.toISOString()]
    );
    const daySet = new Set(rows.map((r: any) => String(r.date_iso).slice(0, 10)));

    const grid: boolean[] = [];
    for (let i = 0; i < 84; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      grid.push(daySet.has(key));
    }
    return { activeDays: daySet.size, grid };
  },

  async getPrCurve(exerciseNameQuery = 'Bench'): Promise<{ dateIso: string; oneRm: number; weightKg: number }[]> {
    const db = await getDb();
    const rows = await db.getAllAsync(
      `SELECT ws.date_iso, MAX(st.one_rm) as best_1rm, MAX(st.weight_kg) as best_kg
       FROM workout_sets st
       JOIN workout_sessions ws ON ws.id = st.session_id
       WHERE LOWER(st.exercise_name) LIKE ? AND st.kind != 'warmup'
       GROUP BY st.session_id
       ORDER BY ws.date_iso ASC`,
      [`%${exerciseNameQuery.toLowerCase()}%`]
    );
    return rows.map((r: any) => ({
      dateIso: r.date_iso,
      oneRm: Number(r.best_1rm || 0),
      weightKg: Number(r.best_kg || 0),
    }));
  },

  async getMuscleVolume(days = 30): Promise<Record<string, number>> {
    const db = await getDb();
    const start = new Date();
    start.setDate(start.getDate() - days);
    const rows = await db.getAllAsync(
      `SELECT st.primary_muscle, SUM(st.weight_kg * st.reps) as vol
       FROM workout_sets st
       JOIN workout_sessions ws ON ws.id = st.session_id
       WHERE ws.date_iso >= ? AND st.kind != 'warmup'
       GROUP BY st.primary_muscle`,
      [start.toISOString()]
    );
    const map: Record<string, number> = {};
    for (const r of rows as any[]) {
      map[String(r.primary_muscle).toLowerCase()] = Math.round(Number(r.vol || 0));
    }
    return map;
  },

  async getMeasures(key?: string): Promise<BodyMeasureRow[]> {
    const db = await getDb();
    const rows = key
      ? await db.getAllAsync(
          'SELECT * FROM body_measures WHERE measure_key = ? ORDER BY date_iso DESC LIMIT 30',
          [key]
        )
      : await db.getAllAsync('SELECT * FROM body_measures ORDER BY date_iso DESC LIMIT 60');

    return rows.map((r: any) => ({
      id: r.id,
      dateIso: r.date_iso,
      key: r.measure_key,
      value: Number(r.value),
      leftValue: r.left_value !== null && r.left_value !== undefined ? Number(r.left_value) : null,
      rightValue: r.right_value !== null && r.right_value !== undefined ? Number(r.right_value) : null,
      note: r.note || '',
    }));
  },

  async addMeasure(
    key: string,
    value: number,
    leftValue: number | null = null,
    rightValue: number | null = null,
    note = ''
  ): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO body_measures (id, date_iso, measure_key, value, left_value, right_value, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [`bm-${Date.now()}`, new Date().toISOString(), key, value, leftValue, rightValue, note]
    );
  },

  async getNotes(): Promise<JournalNoteRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync(
      'SELECT * FROM journal_notes ORDER BY pinned DESC, date_iso DESC LIMIT 100'
    );
    return rows.map((r: any) => ({
      id: r.id,
      dateIso: r.date_iso,
      kind: (r.kind || 'note') as NoteKind,
      title: r.title,
      body: r.body || '',
      exerciseId: r.exercise_id ?? null,
      pinned: Boolean(r.pinned),
    }));
  },

  async addNote(title: string, body: string, kind: NoteKind = 'note'): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO journal_notes (id, date_iso, kind, title, body, exercise_id, pinned)
       VALUES (?, ?, ?, ?, ?, NULL, 0)`,
      [`note-${Date.now()}`, new Date().toISOString(), kind, title, body]
    );
  },

  async togglePinNote(id: string): Promise<void> {
    const db = await getDb();
    const row: any = await db.getFirstAsync('SELECT pinned FROM journal_notes WHERE id = ?', [id]);
    const next = row && row.pinned ? 0 : 1;
    await db.runAsync('UPDATE journal_notes SET pinned = ? WHERE id = ?', [next, id]);
  },
};
