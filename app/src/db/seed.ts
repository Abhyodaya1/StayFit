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
    const row: any = await db.getFirstAsync("SELECT value FROM settings WHERE key = 'seeded_v2'");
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
        DELETE FROM crew_members;
        DELETE FROM pulse_posts;
        DELETE FROM pulse_comments;
        DELETE FROM targets;
        DELETE FROM gym_pool;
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

    // 7. Seed Crew Members (C1)
    const crewSeed = [
      ['crew-alex', 'Alex', 'alex', 3, 3, 0, 'Hit 85 kg bench today'],
      ['crew-maya', 'Maya', 'maya', 2, 3, 0, 'Evening Pull session'],
      ['crew-kai', 'Kai', 'kai', 2, 3, 0, 'Legs & core locked in'],
      ['crew-sam', 'Sam', 'sam', 1, 3, 0, 'Protect mode week'],
    ];
    for (const c of crewSeed) {
      await db.runAsync(
        `INSERT OR REPLACE INTO crew_members (id, name, avatar_key, sessions_done, weekly_goal, cheered, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        c
      );
    }

    // 8. Seed Pulse Feed & Reels (C3)
    const pulseSeed = [
      ['pulse-1', 'Maya K.', 'maya', 'Everyone', 'feed', 'New PR', 'Paused 82.5 kg for a clean triple on bench after six weeks of steady tempo work.', 'pulse_bench', 'Local Gym', '24m ago', null, 0, 0],
      ['pulse-2', 'Anonymous', 'anon', 'Everyone', 'feed', 'What kept me going', 'Switched to Protect mode today instead of skipping. Twenty minutes of clean cable rows still counts.', null, 'Local Gym', '1h ago', 'Respect', 0, 0],
      ['pulse-3', 'Jordan Vance', 'maya', 'Crew', 'feed', 'New PR', 'Hit 75 kg × 8 on Barbell Bench Press at Local Gym.', null, 'Local Gym', '3d ago', null, 1, 1],
      ['pulse-4', 'Kai R.', 'kai', 'Everyone', 'reel', 'Form Check', 'Controlled 3-second eccentric on Romanian Deadlifts — zero lower back drift.', 'pulse_reel', 'Local Gym', '4h ago', null, 0, 0],
      ['pulse-5', 'Alex T.', 'alex', 'Crew', 'reel', 'Tempo Set', 'Full-depth goblet squats with a 2-second pause at the bottom.', 'pulse_bench', 'Home Dumbbells', '1d ago', 'Inspired', 0, 0],
    ];
    for (const p of pulseSeed) {
      await db.runAsync(
        `INSERT OR REPLACE INTO pulse_posts (id, author_alias, avatar_key, audience, kind, tag, caption, media_key, place_name, time_ago, user_reaction, is_saved, is_mine)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    }

    await db.runAsync(
      `INSERT OR REPLACE INTO pulse_comments (id, post_id, author_alias, text, time_ago)
       VALUES (?, ?, ?, ?, ?)`,
      ['cmt-1', 'pulse-1', 'Jordan Vance', 'Clean pause! Control off the chest paid off.', '12m ago']
    );
    await db.runAsync(
      `INSERT OR REPLACE INTO pulse_comments (id, post_id, author_alias, text, time_ago)
       VALUES (?, ?, ?, ?, ?)`,
      ['cmt-2', 'pulse-2', 'Alex T.', 'Showing up on low-energy days is the real cheat code.', '42m ago']
    );

    // 9. Seed Targets (C4)
    await db.runAsync(
      `INSERT OR REPLACE INTO targets (id, title, current_val, target_val, unit, achieved) VALUES (?, ?, ?, ?, ?, ?)`,
      ['tgt-1', 'Bench 90 kg', 83, 90, 'kg', 0]
    );
    await db.runAsync(
      `INSERT OR REPLACE INTO targets (id, title, current_val, target_val, unit, achieved) VALUES (?, ?, ?, ?, ?, ?)`,
      ['tgt-2', 'Squat 140 kg', 125, 140, 'kg', 0]
    );
    await db.runAsync(
      `INSERT OR REPLACE INTO targets (id, title, current_val, target_val, unit, achieved) VALUES (?, ?, ?, ?, ?, ?)`,
      ['tgt-3', '12-Week Consistency', 12, 12, 'wks', 1]
    );

    // 10. Seed Local Gym Pool (A2)
    const poolSeed = [
      ['pool-1', 'Dev K.', 'Gym OG', 'Evening', 'place-local-gym', 0],
      ['pool-2', 'Riya M.', 'Locked In', 'Morning', 'place-local-gym', 1],
      ['pool-3', 'Kabir S.', 'Beginner', 'Evening', 'place-local-gym', 0],
    ];
    for (const gp of poolSeed) {
      await db.runAsync(
        `INSERT OR REPLACE INTO gym_pool (id, alias, experience_tag, window_label, place_id, connected) VALUES (?, ?, ?, ?, ?, ?)`,
        gp
      );
    }

    // 11. Seed Default Settings
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('unit', 'kg')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('weeklyGoal', '3')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('lightSession', '0')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('activePlaceId', 'place-local-gym')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('restDefaultSec', '75')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('screenFlash', '1')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('readiness', 'maintain')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('goalMode', 'maintain')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('elo', '1240')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('eloDelta', '30')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('streakDays', '14')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('xp', '1420')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('shareJamWithCrew', '1')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('userAlias', 'Jordan Vance')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('userHandle', '@jvance')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('userTag', 'Locked In')");
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('seeded_v2', '1')");
  });
}
