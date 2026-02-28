import Database from 'better-sqlite3'

export function initializeDatabase(db: Database.Database): void {
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS identity_statements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      morning_completed INTEGER NOT NULL DEFAULT 0,
      evening_completed INTEGER NOT NULL DEFAULT 0,
      mood INTEGER CHECK(mood BETWEEN 1 AND 10),
      energy INTEGER CHECK(energy BETWEEN 1 AND 10),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS morning_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id INTEGER NOT NULL REFERENCES daily_entries(id) ON DELETE CASCADE,
      wake_time TEXT,
      sunlight_minutes INTEGER DEFAULT 0,
      caffeine_delayed_90min INTEGER DEFAULT 0,
      cold_exposure INTEGER DEFAULT 0,
      meditation_minutes INTEGER DEFAULT 0,
      exercise_done INTEGER DEFAULT 0,
      exercise_type TEXT,
      exercise_duration INTEGER,
      intention TEXT,
      identity_affirmation TEXT,
      creative_observation TEXT,
      top3 TEXT
    );

    CREATE TABLE IF NOT EXISTS evening_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id INTEGER NOT NULL REFERENCES daily_entries(id) ON DELETE CASCADE,
      wins TEXT,
      lessons TEXT,
      owned_failure TEXT,
      emotional_pattern TEXT,
      shadow_insight TEXT,
      creative_capture TEXT,
      tomorrow_focus TEXT,
      sleep_target_time TEXT
    );

    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      identity_statement TEXT,
      cue TEXT,
      craving TEXT,
      response TEXT,
      reward TEXT,
      two_minute_version TEXT,
      frequency TEXT NOT NULL DEFAULT 'daily',
      archived_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS habit_completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      satisfaction INTEGER CHECK(satisfaction BETWEEN 1 AND 5),
      notes TEXT,
      UNIQUE(habit_id, date)
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      galpin_adaptation TEXT,
      duration_min INTEGER,
      intensity INTEGER CHECK(intensity BETWEEN 1 AND 10),
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS sleep_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      bedtime TEXT,
      wake_time TEXT,
      quality_1_10 INTEGER CHECK(quality_1_10 BETWEEN 1 AND 10),
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      life_task_connection TEXT,
      phase TEXT NOT NULL DEFAULT 'Apprentice',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS mastery_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      minutes INTEGER NOT NULL DEFAULT 0,
      breakthrough TEXT,
      obstacle TEXT,
      mentor_notes TEXT
    );

    CREATE TABLE IF NOT EXISTS creative_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      prompt TEXT,
      content TEXT,
      medium TEXT,
      observations TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reflections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      prompt_type TEXT,
      content TEXT,
      law_reference TEXT,
      pattern_tag TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS weekly_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_start TEXT NOT NULL UNIQUE,
      wins TEXT,
      patterns TEXT,
      protocol_score REAL,
      habit_score REAL,
      mastery_hours REAL,
      creative_output TEXT,
      strategic_lesson TEXT,
      identity_evolution TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS life_task (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      statement TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS creative_projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quick_ideas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      project_id INTEGER REFERENCES creative_projects(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `)
}
