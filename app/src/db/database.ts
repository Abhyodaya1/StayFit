import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('crew_gymmane.db');
      await initSchema(db);
      return db;
    })();
  }
  return dbPromise;
}

async function initSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      primary_muscle TEXT NOT NULL,
      secondary_json TEXT NOT NULL DEFAULT '[]',
      equipment TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      art TEXT NOT NULL DEFAULT '',
      steps_json TEXT NOT NULL DEFAULT '[]',
      is_favorite INTEGER NOT NULL DEFAULT 0,
      is_custom INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS places (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      equipment_json TEXT NOT NULL DEFAULT '[]',
      bar_weight REAL NOT NULL DEFAULT 20,
      plates_json TEXT NOT NULL DEFAULT '{}',
      is_active INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS routines (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      muscles_json TEXT NOT NULL DEFAULT '[]',
      exercise_ids_json TEXT NOT NULL DEFAULT '[]',
      day_of_week INTEGER,
      is_rotation INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS workout_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      date_iso TEXT NOT NULL,
      duration_sec INTEGER NOT NULL DEFAULT 0,
      total_volume_kg REAL NOT NULL DEFAULT 0,
      sets_completed INTEGER NOT NULL DEFAULT 0,
      is_light INTEGER NOT NULL DEFAULT 0,
      routine_id TEXT
    );

    CREATE TABLE IF NOT EXISTS workout_sets (
      id TEXT PRIMARY KEY NOT NULL,
      session_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      primary_muscle TEXT NOT NULL,
      set_num INTEGER NOT NULL,
      kind TEXT NOT NULL DEFAULT 'normal',
      weight_kg REAL NOT NULL DEFAULT 0,
      reps INTEGER NOT NULL DEFAULT 0,
      left_reps INTEGER,
      right_reps INTEGER,
      rpe REAL,
      one_rm REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS body_measures (
      id TEXT PRIMARY KEY NOT NULL,
      date_iso TEXT NOT NULL,
      measure_key TEXT NOT NULL,
      value REAL NOT NULL,
      left_value REAL,
      right_value REAL,
      note TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS journal_notes (
      id TEXT PRIMARY KEY NOT NULL,
      date_iso TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'note',
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      exercise_id TEXT,
      pinned INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crew_members (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      avatar_key TEXT NOT NULL,
      sessions_done INTEGER NOT NULL DEFAULT 0,
      weekly_goal INTEGER NOT NULL DEFAULT 3,
      cheered INTEGER NOT NULL DEFAULT 0,
      note TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS pulse_posts (
      id TEXT PRIMARY KEY NOT NULL,
      author_alias TEXT NOT NULL,
      avatar_key TEXT NOT NULL,
      audience TEXT NOT NULL DEFAULT 'Everyone',
      kind TEXT NOT NULL DEFAULT 'feed',
      tag TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL,
      media_key TEXT,
      place_name TEXT NOT NULL DEFAULT 'Local Gym',
      time_ago TEXT NOT NULL DEFAULT 'Just now',
      user_reaction TEXT,
      is_saved INTEGER NOT NULL DEFAULT 0,
      is_mine INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pulse_comments (
      id TEXT PRIMARY KEY NOT NULL,
      post_id TEXT NOT NULL,
      author_alias TEXT NOT NULL,
      text TEXT NOT NULL,
      time_ago TEXT NOT NULL DEFAULT 'Just now'
    );

    CREATE TABLE IF NOT EXISTS targets (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      current_val REAL NOT NULL DEFAULT 0,
      target_val REAL NOT NULL DEFAULT 1,
      unit TEXT NOT NULL DEFAULT '',
      achieved INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS gym_pool (
      id TEXT PRIMARY KEY NOT NULL,
      alias TEXT NOT NULL,
      experience_tag TEXT NOT NULL,
      window_label TEXT NOT NULL,
      place_id TEXT NOT NULL,
      connected INTEGER NOT NULL DEFAULT 0
    );
  `);
}
