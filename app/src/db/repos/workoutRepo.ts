import { getDb } from '../database';
import { SetKind, WorkoutSessionRow, WorkoutSetRow } from '../../types/models';

export function computeOneRm(weightKg: number, reps: number, kind: SetKind, rpe: number | null): number {
  if (kind === 'warmup' || reps <= 0 || weightKg <= 0) return 0;
  // Epley formula (adjusted slightly when RPE < 10)
  const effectiveReps = rpe && rpe >= 6 && rpe <= 10 ? reps + (10 - rpe) : reps;
  return Math.round(weightKg * (1 + effectiveReps / 30) * 10) / 10;
}

export const workoutRepo = {
  async getSessions(limit = 50): Promise<WorkoutSessionRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync(
      'SELECT * FROM workout_sessions ORDER BY date_iso DESC LIMIT ?',
      [limit]
    );
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      dateIso: r.date_iso,
      durationSec: Number(r.duration_sec),
      totalVolumeKg: Number(r.total_volume_kg),
      setsCompleted: Number(r.sets_completed),
      isLight: Boolean(r.is_light),
      routineId: r.routine_id ?? null,
    }));
  },

  async getSetsForSession(sessionId: string): Promise<WorkoutSetRow[]> {
    const db = await getDb();
    const rows = await db.getAllAsync(
      'SELECT * FROM workout_sets WHERE session_id = ? ORDER BY exercise_id, set_num ASC',
      [sessionId]
    );
    return rows.map(mapSetRow);
  },

  async getExerciseHistory(exerciseId: string, limit = 12): Promise<{ dateIso: string; bestKg: number; bestReps: number; oneRm: number; setsCount: number }[]> {
    const db = await getDb();
    const rows = await db.getAllAsync(
      `SELECT ws.date_iso, MAX(st.weight_kg) as best_kg, MAX(st.reps) as best_reps, MAX(st.one_rm) as best_1rm, COUNT(st.id) as sets_count
       FROM workout_sets st
       JOIN workout_sessions ws ON ws.id = st.session_id
       WHERE st.exercise_id = ? AND st.kind != 'warmup'
       GROUP BY st.session_id
       ORDER BY ws.date_iso DESC
       LIMIT ?`,
      [exerciseId, limit]
    );
    return rows.map((r: any) => ({
      dateIso: r.date_iso,
      bestKg: Number(r.best_kg || 0),
      bestReps: Number(r.best_reps || 0),
      oneRm: Number(r.best_1rm || 0),
      setsCount: Number(r.sets_count || 0),
    }));
  },

  async saveSession(
    session: Omit<WorkoutSessionRow, 'id'> & { id?: string },
    sets: Omit<WorkoutSetRow, 'id' | 'sessionId'>[]
  ): Promise<string> {
    const db = await getDb();
    const sessionId = session.id || `sess-${Date.now()}`;
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO workout_sessions (id, title, date_iso, duration_sec, total_volume_kg, sets_completed, is_light, routine_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sessionId,
          session.title,
          session.dateIso,
          session.durationSec,
          session.totalVolumeKg,
          session.setsCompleted,
          session.isLight ? 1 : 0,
          session.routineId,
        ]
      );
      for (let i = 0; i < sets.length; i++) {
        const st = sets[i];
        await db.runAsync(
          `INSERT INTO workout_sets (id, session_id, exercise_id, exercise_name, primary_muscle, set_num, kind, weight_kg, reps, left_reps, right_reps, rpe, one_rm)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `set-${sessionId}-${i}`,
            sessionId,
            st.exerciseId,
            st.exerciseName,
            st.primaryMuscle,
            st.setNum,
            st.kind,
            st.weightKg,
            st.reps,
            st.leftReps,
            st.rightReps,
            st.rpe,
            st.oneRm,
          ]
        );
      }
    });
    return sessionId;
  },

  async getWeeklyCount(): Promise<number> {
    const db = await getDb();
    const now = new Date();
    const day = now.getDay();
    const diffToMon = (day + 6) % 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
    const row: any = await db.getFirstAsync(
      'SELECT COUNT(*) as cnt FROM workout_sessions WHERE date_iso >= ?',
      [monday.toISOString()]
    );
    return Number(row?.cnt || 0);
  },
};

function mapSetRow(r: any): WorkoutSetRow {
  return {
    id: r.id,
    sessionId: r.session_id,
    exerciseId: r.exercise_id,
    exerciseName: r.exercise_name,
    primaryMuscle: r.primary_muscle,
    setNum: Number(r.set_num),
    kind: (r.kind || 'normal') as SetKind,
    weightKg: Number(r.weight_kg),
    reps: Number(r.reps),
    leftReps: r.left_reps !== null && r.left_reps !== undefined ? Number(r.left_reps) : null,
    rightReps: r.right_reps !== null && r.right_reps !== undefined ? Number(r.right_reps) : null,
    rpe: r.rpe !== null && r.rpe !== undefined ? Number(r.rpe) : null,
    oneRm: Number(r.one_rm || 0),
  };
}
