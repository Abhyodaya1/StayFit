import { getDb } from './database';
import exercisesRaw from '../data/exercises.json';
import { computeOneRm } from './repos/workoutRepo';

interface RawExercise {
  id: string;
  name: string;
  primary: string;
  secondary: string[];
  equipment: string;
  difficulty: string;
  art: string;
  steps: string[];
}

const RAW_EXERCISES = exercisesRaw as RawExercise[];

/**
 * Populates SQLite on first launch with:
 * - Full 488-exercise GymMane catalog
 * - 2 Saved Places: Local Gym & Home Dumbbells
 * - PPL + Upper/Lower routines
 * - 8 weeks of realistic workout history & PR curves
 * - Body measurements & training journal notes
 */
export async function ensureSeeded(forceReset = false): Promise<void> {
  const db = await getDb();

  if (!forceReset) {
    const row: any = await db.getFirstAsync("SELECT value FROM settings WHERE key = 'seeded_v1'");
    if (row?.value === '1') return;
  }

  await db.withTransactionAsync(async () => {
    if (forceReset) {
      await db.execAsync(`
        DELETE FROM exercises;
        DELETE FROM places;
        DELETE FROM routines;
        DELETE FROM workout_sessions;
        DELETE FROM workout_sets;
        DELETE FROM body_measures;
        DELETE FROM journal_notes;
        DELETE FROM settings;
      `);
    }

    // 1. Seed Exercises (all 488)
    const favIds = new Set(['EIeI8Vf', 'SpYC0Kp', '3TZduzM', 'ns0SIbU']);
    for (const ex of RAW_EXERCISES) {
      await db.runAsync(
        `INSERT OR REPLACE INTO exercises (id, name, primary_muscle, secondary_json, equipment, difficulty, art, steps_json, is_favorite, is_custom)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          ex.id,
          ex.name,
          ex.primary,
          JSON.stringify(ex.secondary || []),
          ex.equipment,
          ex.difficulty,
          ex.art || '',
          JSON.stringify(ex.steps || []),
          favIds.has(ex.id) ? 1 : 0,
        ]
      );
    }

    // 2. Seed 2 Places: Local Gym & Home Dumbbells
    await db.runAsync(
      `INSERT OR REPLACE INTO places (id, name, subtitle, equipment_json, bar_weight, plates_json, is_active)
       VALUES (?, ?, ?, ?, 20, ?, 1)`,
      [
        'place-local-gym',
        'Local Gym',
        'Full free weights, cables & machines',
        JSON.stringify(['Barbell', 'Dumbbell', 'Cable', 'Leverage Machine', 'Bodyweight']),
        JSON.stringify({ '20': 4, '10': 2, '5': 2, '2.5': 2, '1.25': 2 }),
      ]
    );

    await db.runAsync(
      `INSERT OR REPLACE INTO places (id, name, subtitle, equipment_json, bar_weight, plates_json, is_active)
       VALUES (?, ?, ?, ?, 20, ?, 0)`,
      [
        'place-home-dumbbells',
        'Home Dumbbells',
        'Adjustable dumbbells & bodyweight',
        JSON.stringify(['Dumbbell', 'Bodyweight']),
        JSON.stringify({ '5': 2, '2.5': 2 }),
      ]
    );

    // 3. Seed PPL + Upper/Lower Routines
    const backIds = RAW_EXERCISES.filter((e) => e.primary === 'back').slice(0, 3).map((e) => e.id);
    const legIds = RAW_EXERCISES.filter((e) => e.primary === 'legs' || e.primary === 'quads' || e.primary === 'glutes')
      .slice(0, 3)
      .map((e) => e.id);

    const routines = [
      {
        id: 'rot-push',
        name: 'Push · Chest & Triceps',
        muscles: ['chest', 'shoulders', 'triceps'],
        exerciseIds: ['SpYC0Kp', 'ns0SIbU', 'EIeI8Vf'],
        dayOfWeek: 0,
        isRotation: 1,
      },
      {
        id: 'rot-pull',
        name: 'Pull · Back & Biceps',
        muscles: ['back', 'biceps'],
        exerciseIds: backIds,
        dayOfWeek: 2,
        isRotation: 1,
      },
      {
        id: 'rot-legs',
        name: 'Legs · Quads & Posterior',
        muscles: ['quads', 'hamstrings', 'glutes'],
        exerciseIds: legIds,
        dayOfWeek: 4,
        isRotation: 1,
      },
      {
        id: 'rot-upper',
        name: 'Upper / Lower · Upper A',
        muscles: ['chest', 'back', 'shoulders'],
        exerciseIds: ['EIeI8Vf', ...(backIds.slice(0, 2))],
        dayOfWeek: null,
        isRotation: 0,
      },
    ];

    for (const r of routines) {
      await db.runAsync(
        `INSERT OR REPLACE INTO routines (id, name, muscles_json, exercise_ids_json, day_of_week, is_rotation)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [r.id, r.name, JSON.stringify(r.muscles), JSON.stringify(r.exerciseIds), r.dayOfWeek, r.isRotation]
      );
    }

    // 4. Seed 8 Weeks of Workout History (3 sessions/week = 24 sessions, progressive overload)
    const now = new Date();
    let setCounter = 1;
    for (let week = 7; week >= 0; week--) {
      const progressFactor = (7 - week) * 2.5;
      const weekOffsets = [week * 7 + 5, week * 7 + 3, week * 7 + 1];

      const templates = [
        {
          title: 'Push · Chest & Triceps',
          routineId: 'rot-push',
          ex: [
            { id: 'SpYC0Kp', name: 'Dumbbell Bench Press', primary: 'chest', baseKg: 12.5 + progressFactor * 0.5, reps: 10 },
            { id: 'EIeI8Vf', name: 'Barbell Bench Press', primary: 'chest', baseKg: 45 + progressFactor, reps: 8 },
          ],
        },
        {
          title: 'Pull · Back & Biceps',
          routineId: 'rot-pull',
          ex: [
            {
              id: backIds[0] || 'EIeI8Vf',
              name: RAW_EXERCISES.find((x) => x.id === backIds[0])?.name || 'Barbell Row',
              primary: 'back',
              baseKg: 40 + progressFactor,
              reps: 10,
            },
          ],
        },
        {
          title: 'Legs · Quads & Posterior',
          routineId: 'rot-legs',
          ex: [
            {
              id: legIds[0] || 'EIeI8Vf',
              name: RAW_EXERCISES.find((x) => x.id === legIds[0])?.name || 'Barbell Squat',
              primary: 'quads',
              baseKg: 55 + progressFactor * 1.25,
              reps: 8,
            },
          ],
        },
      ];

      for (let i = 0; i < 3; i++) {
        // Leave last slot of current week unlogged so "This week" shows 2 / 3 days
        if (week === 0 && i === 2) continue;

        const d = new Date(now);
        d.setDate(now.getDate() - weekOffsets[i]);
        d.setHours(18, 30, 0, 0);
        const tpl = templates[i];
        const sessId = `seed-sess-w${week}-${i}`;
        let totalVol = 0;
        let totalSets = 0;

        for (const item of tpl.ex) {
          for (let sNum = 1; sNum <= 3; sNum++) {
            const w = Math.round(item.baseKg * 2) / 2;
            const oneRm = computeOneRm(w, item.reps, 'normal', 8);
            totalVol += w * item.reps;
            totalSets += 1;
            await db.runAsync(
              `INSERT INTO workout_sets (id, session_id, exercise_id, exercise_name, primary_muscle, set_num, kind, weight_kg, reps, left_reps, right_reps, rpe, one_rm)
               VALUES (?, ?, ?, ?, ?, ?, 'normal', ?, ?, NULL, NULL, 8, ?)`,
              [`seed-set-${setCounter++}`, sessId, item.id, item.name, item.primary, sNum, w, item.reps, oneRm]
            );
          }
        }

        await db.runAsync(
          `INSERT INTO workout_sessions (id, title, date_iso, duration_sec, total_volume_kg, sets_completed, is_light, routine_id)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
          [sessId, tpl.title, d.toISOString(), 1800 + i * 240, Math.round(totalVol), totalSets, tpl.routineId]
        );
      }
    }

    // 5. Seed Body Measurements (8 weeks trend)
    const bwSamples = [75.6, 75.3, 75.1, 74.9, 74.8, 74.5, 74.4, 74.2];
    for (let w = 0; w < bwSamples.length; w++) {
      const d = new Date(now);
      d.setDate(now.getDate() - (7 - w) * 7);
      await db.runAsync(
        `INSERT INTO body_measures (id, date_iso, measure_key, value, left_value, right_value, note)
         VALUES (?, ?, 'weight', ?, NULL, NULL, 'Morning weigh-in')`,
        [`seed-bw-${w}`, d.toISOString(), bwSamples[w]]
      );
    }
    await db.runAsync(
      `INSERT INTO body_measures (id, date_iso, measure_key, value, left_value, right_value, note)
       VALUES (?, ?, 'arm', 36.5, 36.2, 36.5, 'Flexed')`,
      ['seed-arm-1', now.toISOString()]
    );

    // 6. Seed Journal Notes
    await db.runAsync(
      `INSERT INTO journal_notes (id, date_iso, kind, title, body, exercise_id, pinned)
       VALUES (?, ?, 'done', ?, ?, 'SpYC0Kp', 1)`,
      [
        'seed-note-1',
        now.toISOString(),
        'Dumbbell Bench feels rock solid',
        'Tucked elbows at 45 degrees and paused 1s at bottom. Ready for +2.5 kg next week.',
      ]
    );
    await db.runAsync(
      `INSERT INTO journal_notes (id, date_iso, kind, title, body, exercise_id, pinned)
       VALUES (?, ?, 'plan', ?, ?, NULL, 0)`,
      [
        'seed-note-2',
        new Date(now.getTime() - 86400000 * 3).toISOString(),
        'Deload check after Week 8',
        'Keep RPE around 7-8 on compounds and hit 10k steps on rest days.',
      ]
    );

    // 7. Seed Default Settings
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('unit', 'kg')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('weeklyGoal', '3')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('lightSession', '0')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('activePlaceId', 'place-local-gym')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('restDefaultSec', '75')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('screenFlash', '1')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('seeded_v1', '1')");
  });
}
