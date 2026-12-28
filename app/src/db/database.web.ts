/**
 * Web-compatible SQLite shim backed by localStorage so the exact same Expo app
 * runs in any browser (GitHub Pages, Vercel, Netlify, or `expo start --web`)
 * with zero WASM/COOP/COEP header requirements.
 */

const STORAGE_KEY = 'crew_gymmane_web_db_v1';

interface WebTables {
  exercises: Record<string, any>[];
  places: Record<string, any>[];
  routines: Record<string, any>[];
  workout_sessions: Record<string, any>[];
  workout_sets: Record<string, any>[];
  body_measures: Record<string, any>[];
  journal_notes: Record<string, any>[];
  settings: Record<string, any>[];
}

function emptyTables(): WebTables {
  return {
    exercises: [],
    places: [],
    routines: [],
    workout_sessions: [],
    workout_sets: [],
    body_measures: [],
    journal_notes: [],
    settings: [],
  };
}

class WebDatabase {
  private tables: WebTables;

  constructor() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      this.tables = raw ? { ...emptyTables(), ...JSON.parse(raw) } : emptyTables();
    } catch {
      this.tables = emptyTables();
    }
  }

  private save() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tables));
      }
    } catch {
      // Ignore quota errors
    }
  }

  async withTransactionAsync(fn: () => Promise<void>): Promise<void> {
    await fn();
    this.save();
  }

  async execAsync(sql: string): Promise<void> {
    const clean = sql.trim();
    if (clean.includes('DELETE FROM exercises')) this.tables.exercises = [];
    if (clean.includes('DELETE FROM places')) this.tables.places = [];
    if (clean.includes('DELETE FROM routines')) this.tables.routines = [];
    if (clean.includes('DELETE FROM workout_sessions')) this.tables.workout_sessions = [];
    if (clean.includes('DELETE FROM workout_sets')) this.tables.workout_sets = [];
    if (clean.includes('DELETE FROM body_measures')) this.tables.body_measures = [];
    if (clean.includes('DELETE FROM journal_notes')) this.tables.journal_notes = [];
    if (clean.includes('DELETE FROM settings')) this.tables.settings = [];
    this.save();
  }

  async runAsync(sql: string, params: any[] = []): Promise<void> {
    const s = sql.replace(/\s+/g, ' ').trim();

    if (s.startsWith('INSERT OR REPLACE INTO exercises') || s.startsWith('INSERT INTO exercises')) {
      const isCustom = s.includes(', 0, 1)') ? 1 : 0;
      const rec = {
        id: params[0],
        name: params[1],
        primary_muscle: params[2],
        secondary_json: params[3],
        equipment: params[4],
        difficulty: params[5],
        art: params[6],
        steps_json: params[7],
        is_favorite: params[8] ?? 0,
        is_custom: isCustom,
      };
      this.upsert('exercises', 'id', rec);
    } else if (s.startsWith('UPDATE exercises SET is_favorite = ? WHERE id = ?')) {
      const row = this.tables.exercises.find((r) => r.id === params[1]);
      if (row) row.is_favorite = params[0];
    } else if (s.startsWith('INSERT OR REPLACE INTO places')) {
      this.upsert('places', 'id', {
        id: params[0],
        name: params[1],
        subtitle: params[2],
        equipment_json: params[3],
        bar_weight: 20,
        plates_json: params[4],
        is_active: s.includes(', 1)') ? 1 : 0,
      });
    } else if (s.startsWith('INSERT INTO places')) {
      this.upsert('places', 'id', {
        id: params[0],
        name: params[1],
        subtitle: params[2],
        equipment_json: params[3],
        bar_weight: 20,
        plates_json: '{"20":2,"10":2,"5":2,"2.5":2,"1.25":2}',
        is_active: 0,
      });
    } else if (s === 'UPDATE places SET is_active = 0') {
      this.tables.places.forEach((p) => (p.is_active = 0));
    } else if (s.startsWith('UPDATE places SET is_active = 1 WHERE id = ?')) {
      const p = this.tables.places.find((r) => r.id === params[0]);
      if (p) p.is_active = 1;
    } else if (s.startsWith('UPDATE places SET equipment_json = ? WHERE id = ?')) {
      const p = this.tables.places.find((r) => r.id === params[1]);
      if (p) p.equipment_json = params[0];
    } else if (s.startsWith('INSERT OR REPLACE INTO routines')) {
      this.upsert('routines', 'id', {
        id: params[0],
        name: params[1],
        muscles_json: params[2],
        exercise_ids_json: params[3],
        day_of_week: params[4],
        is_rotation: params[5],
      });
    } else if (s.startsWith('DELETE FROM routines WHERE id = ?')) {
      this.tables.routines = this.tables.routines.filter((r) => r.id !== params[0]);
    } else if (s.startsWith('INSERT INTO workout_sessions')) {
      this.upsert('workout_sessions', 'id', {
        id: params[0],
        title: params[1],
        date_iso: params[2],
        duration_sec: params[3],
        total_volume_kg: params[4],
        sets_completed: params[5],
        is_light: params[6],
        routine_id: params[7],
      });
    } else if (s.startsWith('INSERT INTO workout_sets')) {
      this.upsert('workout_sets', 'id', {
        id: params[0],
        session_id: params[1],
        exercise_id: params[2],
        exercise_name: params[3],
        primary_muscle: params[4],
        set_num: params[5],
        kind: params[6],
        weight_kg: params[7],
        reps: params[8],
        left_reps: params[9],
        right_reps: params[10],
        rpe: params[11],
        one_rm: params[12],
      });
    } else if (s.startsWith('INSERT INTO body_measures')) {
      if (s.includes("'weight'")) {
        this.upsert('body_measures', 'id', {
          id: params[0],
          date_iso: params[1],
          measure_key: 'weight',
          value: params[2],
          left_value: null,
          right_value: null,
          note: 'Morning weigh-in',
        });
      } else if (s.includes("'arm'")) {
        this.upsert('body_measures', 'id', {
          id: params[0],
          date_iso: params[1],
          measure_key: 'arm',
          value: 36.5,
          left_value: 36.2,
          right_value: 36.5,
          note: 'Flexed',
        });
      } else {
        this.upsert('body_measures', 'id', {
          id: params[0],
          date_iso: params[1],
          measure_key: params[2],
          value: params[3],
          left_value: params[4],
          right_value: params[5],
          note: params[6],
        });
      }
    } else if (s.startsWith('INSERT INTO journal_notes')) {
      if (s.includes("'done'")) {
        this.upsert('journal_notes', 'id', {
          id: params[0],
          date_iso: params[1],
          kind: 'done',
          title: params[2],
          body: params[3],
          exercise_id: 'SpYC0Kp',
          pinned: 1,
        });
      } else if (s.includes("'plan'")) {
        this.upsert('journal_notes', 'id', {
          id: params[0],
          date_iso: params[1],
          kind: 'plan',
          title: params[2],
          body: params[3],
          exercise_id: null,
          pinned: 0,
        });
      } else {
        this.upsert('journal_notes', 'id', {
          id: params[0],
          date_iso: params[1],
          kind: params[2],
          title: params[3],
          body: params[4],
          exercise_id: null,
          pinned: 0,
        });
      }
    } else if (s.startsWith('UPDATE journal_notes SET pinned = ? WHERE id = ?')) {
      const n = this.tables.journal_notes.find((r) => r.id === params[1]);
      if (n) n.pinned = params[0];
    } else if (s.startsWith('INSERT OR REPLACE INTO settings')) {
      if (params.length >= 2) {
        this.upsert('settings', 'key', { key: params[0], value: params[1] });
      } else {
        const m = s.match(/VALUES \('([^']+)', '([^']+)'\)/);
        if (m) this.upsert('settings', 'key', { key: m[1], value: m[2] });
      }
    }

    this.save();
  }

  private upsert(table: keyof WebTables, pk: string, row: Record<string, any>) {
    const arr = this.tables[table];
    const idx = arr.findIndex((r) => r[pk] === row[pk]);
    if (idx >= 0) arr[idx] = row;
    else arr.push(row);
  }

  async getFirstAsync(sql: string, params: any[] = []): Promise<any> {
    const rows = await this.getAllAsync(sql, params);
    return rows[0] ?? null;
  }

  async getAllAsync(sql: string, params: any[] = []): Promise<any[]> {
    const s = sql.replace(/\s+/g, ' ').trim();

    if (s.includes("FROM settings WHERE key = 'seeded_v1'")) {
      return this.tables.settings.filter((r) => r.key === 'seeded_v1');
    }
    if (s === 'SELECT key, value FROM settings') {
      return [...this.tables.settings];
    }

    if (s.startsWith('SELECT * FROM exercises')) {
      let list = [...this.tables.exercises];
      if (s.includes('WHERE id = ?')) return list.filter((r) => r.id === params[0]);
      if (s.includes('WHERE id IN')) {
        const set = new Set(params);
        return list.filter((r) => set.has(r.id));
      }
      if (s.includes('LOWER(name) LIKE ?')) {
        const q = String(params[0] || '').replace(/%/g, '').toLowerCase();
        if (q) {
          list = list.filter(
            (r) =>
              String(r.name).toLowerCase().includes(q) ||
              String(r.equipment).toLowerCase().includes(q)
          );
        }
        if (s.includes('LOWER(primary_muscle) LIKE ?') && params[2]) {
          const m = String(params[2]).replace(/%/g, '').toLowerCase();
          list = list.filter(
            (r) =>
              String(r.primary_muscle).toLowerCase().includes(m) ||
              String(r.secondary_json).toLowerCase().includes(m)
          );
        }
      }
      list.sort((a, b) => (b.is_favorite - a.is_favorite) || String(a.name).localeCompare(String(b.name)));
      const limit = params[params.length - 1];
      return typeof limit === 'number' ? list.slice(0, limit) : list;
    }
    if (s.startsWith('SELECT is_favorite FROM exercises WHERE id = ?')) {
      return this.tables.exercises.filter((r) => r.id === params[0]);
    }

    if (s.startsWith('SELECT * FROM places')) {
      let list = [...this.tables.places];
      if (s.includes('WHERE is_active = 1')) return list.filter((r) => r.is_active === 1).slice(0, 1);
      list.sort((a, b) => (b.is_active - a.is_active) || String(a.name).localeCompare(String(b.name)));
      return list;
    }
    if (s.startsWith('SELECT equipment_json FROM places WHERE id = ?')) {
      return this.tables.places.filter((r) => r.id === params[0]);
    }

    if (s.startsWith('SELECT * FROM routines')) {
      return [...this.tables.routines].sort(
        (a, b) => (b.is_rotation - a.is_rotation) || String(a.name).localeCompare(String(b.name))
      );
    }

    if (s.startsWith('SELECT * FROM workout_sessions')) {
      const sorted = [...this.tables.workout_sessions].sort((a, b) =>
        String(b.date_iso).localeCompare(String(a.date_iso))
      );
      return typeof params[0] === 'number' ? sorted.slice(0, params[0]) : sorted;
    }
    if (s.startsWith('SELECT date_iso FROM workout_sessions WHERE date_iso >= ?')) {
      return this.tables.workout_sessions.filter((r) => String(r.date_iso) >= String(params[0]));
    }
    if (s.startsWith('SELECT COUNT(*) as cnt FROM workout_sessions WHERE date_iso >= ?')) {
      const cnt = this.tables.workout_sessions.filter((r) => String(r.date_iso) >= String(params[0])).length;
      return [{ cnt }];
    }

    if (s.startsWith('SELECT * FROM workout_sets')) {
      if (s.includes('WHERE session_id = ?')) {
        return this.tables.workout_sets.filter((r) => r.session_id === params[0]);
      }
      return [...this.tables.workout_sets];
    }

    // Exercise history query
    if (s.includes('FROM workout_sets st JOIN workout_sessions ws') && s.includes('st.exercise_id = ?')) {
      const sessMap = new Map(this.tables.workout_sessions.map((ws) => [ws.id, ws]));
      const grouped = new Map<string, any>();
      for (const st of this.tables.workout_sets) {
        if (st.exercise_id !== params[0] || st.kind === 'warmup') continue;
        const ws = sessMap.get(st.session_id);
        if (!ws) continue;
        const cur = grouped.get(st.session_id) || {
          date_iso: ws.date_iso,
          best_kg: 0,
          best_reps: 0,
          best_1rm: 0,
          sets_count: 0,
        };
        cur.best_kg = Math.max(cur.best_kg, st.weight_kg);
        cur.best_reps = Math.max(cur.best_reps, st.reps);
        cur.best_1rm = Math.max(cur.best_1rm, st.one_rm);
        cur.sets_count += 1;
        grouped.set(st.session_id, cur);
      }
      return [...grouped.values()]
        .sort((a, b) => String(b.date_iso).localeCompare(String(a.date_iso)))
        .slice(0, params[1] ?? 12);
    }

    // PR curve query
    if (s.includes('FROM workout_sets st JOIN workout_sessions ws') && s.includes('LOWER(st.exercise_name) LIKE ?')) {
      const q = String(params[0] || '').replace(/%/g, '').toLowerCase();
      const sessMap = new Map(this.tables.workout_sessions.map((ws) => [ws.id, ws]));
      const grouped = new Map<string, any>();
      for (const st of this.tables.workout_sets) {
        if (!String(st.exercise_name).toLowerCase().includes(q) || st.kind === 'warmup') continue;
        const ws = sessMap.get(st.session_id);
        if (!ws) continue;
        const cur = grouped.get(st.session_id) || { date_iso: ws.date_iso, best_1rm: 0, best_kg: 0 };
        cur.best_1rm = Math.max(cur.best_1rm, st.one_rm);
        cur.best_kg = Math.max(cur.best_kg, st.weight_kg);
        grouped.set(st.session_id, cur);
      }
      return [...grouped.values()].sort((a, b) => String(a.date_iso).localeCompare(String(b.date_iso)));
    }

    // Muscle volume query
    if (s.includes('SUM(st.weight_kg * st.reps) as vol')) {
      const cutoff = String(params[0]);
      const sessMap = new Map(this.tables.workout_sessions.map((ws) => [ws.id, ws]));
      const vols = new Map<string, number>();
      for (const st of this.tables.workout_sets) {
        if (st.kind === 'warmup') continue;
        const ws = sessMap.get(st.session_id);
        if (!ws || String(ws.date_iso) < cutoff) continue;
        const m = String(st.primary_muscle);
        vols.set(m, (vols.get(m) || 0) + st.weight_kg * st.reps);
      }
      return [...vols.entries()].map(([primary_muscle, vol]) => ({ primary_muscle, vol }));
    }

    if (s.startsWith('SELECT * FROM body_measures')) {
      let list = [...this.tables.body_measures];
      if (s.includes('WHERE measure_key = ?')) {
        list = list.filter((r) => r.measure_key === params[0]);
      }
      return list.sort((a, b) => String(b.date_iso).localeCompare(String(a.date_iso)));
    }

    if (s.startsWith('SELECT * FROM journal_notes')) {
      return [...this.tables.journal_notes].sort(
        (a, b) => (b.pinned - a.pinned) || String(b.date_iso).localeCompare(String(a.date_iso))
      );
    }
    if (s.startsWith('SELECT pinned FROM journal_notes WHERE id = ?')) {
      return this.tables.journal_notes.filter((r) => r.id === params[0]);
    }

    return [];
  }
}

let webDb: WebDatabase | null = null;

export async function getDb(): Promise<any> {
  if (!webDb) {
    webDb = new WebDatabase();
  }
  return webDb;
}
