import Database from 'better-sqlite3'

export function getProtocolQueries(db: Database.Database) {
  const logSleep = (data: {
    date: string
    bedtime?: string
    wake_time?: string
    quality_1_10?: number
    notes?: string
  }) => {
    db.prepare(`
      INSERT INTO sleep_logs (date, bedtime, wake_time, quality_1_10, notes)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        bedtime = excluded.bedtime,
        wake_time = excluded.wake_time,
        quality_1_10 = excluded.quality_1_10,
        notes = excluded.notes
    `).run(data.date, data.bedtime || null, data.wake_time || null, data.quality_1_10 || null, data.notes || null)
    return db.prepare('SELECT * FROM sleep_logs WHERE date = ?').get(data.date)
  }

  const getSleepLog = (date: string) => {
    return db.prepare('SELECT * FROM sleep_logs WHERE date = ?').get(date)
  }

  const getRecentSleepLogs = (limit: number = 14) => {
    return db.prepare(`
      SELECT * FROM sleep_logs ORDER BY date DESC LIMIT ?
    `).all(limit)
  }

  const logWorkout = (data: {
    date: string
    type: string
    galpin_adaptation?: string
    duration_min?: number
    intensity?: number
    notes?: string
  }) => {
    return db.prepare(`
      INSERT INTO workouts (date, type, galpin_adaptation, duration_min, intensity, notes)
      VALUES (?, ?, ?, ?, ?, ?)
      RETURNING *
    `).get(
      data.date, data.type, data.galpin_adaptation || null,
      data.duration_min || null, data.intensity || null, data.notes || null
    )
  }

  const getWorkoutsForDate = (date: string) => {
    return db.prepare('SELECT * FROM workouts WHERE date = ? ORDER BY rowid ASC').all(date)
  }

  const getRecentWorkouts = (limit: number = 20) => {
    return db.prepare(`
      SELECT * FROM workouts ORDER BY date DESC, rowid DESC LIMIT ?
    `).all(limit)
  }

  const getWeeklyProtocolScore = (weekStart: string, weekEnd: string) => {
    const sleepDays = (db.prepare(`
      SELECT COUNT(*) as cnt FROM sleep_logs WHERE date >= ? AND date <= ?
    `).get(weekStart, weekEnd) as any).cnt

    const workoutDays = (db.prepare(`
      SELECT COUNT(DISTINCT date) as cnt FROM workouts WHERE date >= ? AND date <= ?
    `).get(weekStart, weekEnd) as any).cnt

    const meditationDays = (db.prepare(`
      SELECT COUNT(*) as cnt FROM morning_logs ml
      JOIN daily_entries de ON de.id = ml.entry_id
      WHERE de.date >= ? AND de.date <= ? AND ml.meditation_minutes > 0
    `).get(weekStart, weekEnd) as any).cnt

    return { sleepDays, workoutDays, meditationDays }
  }

  return {
    logSleep,
    getSleepLog,
    getRecentSleepLogs,
    logWorkout,
    getWorkoutsForDate,
    getRecentWorkouts,
    getWeeklyProtocolScore,
  }
}
