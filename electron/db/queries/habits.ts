import Database from 'better-sqlite3'

export function getHabitQueries(db: Database.Database) {
  const getAllHabits = () => {
    return db.prepare(`
      SELECT * FROM habits WHERE archived_at IS NULL ORDER BY created_at ASC
    `).all()
  }

  const createHabit = (data: {
    name: string
    identity_statement?: string
    cue?: string
    craving?: string
    response?: string
    reward?: string
    two_minute_version?: string
    frequency?: string
  }) => {
    const result = db.prepare(`
      INSERT INTO habits (name, identity_statement, cue, craving, response, reward, two_minute_version, frequency)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING *
    `).get(
      data.name,
      data.identity_statement || null,
      data.cue || null,
      data.craving || null,
      data.response || null,
      data.reward || null,
      data.two_minute_version || null,
      data.frequency || 'daily'
    )
    return result
  }

  const updateHabit = (id: number, data: Record<string, any>) => {
    const keys = Object.keys(data)
    const sets = keys.map(k => `${k} = ?`).join(', ')
    const vals = keys.map(k => data[k])
    db.prepare(`UPDATE habits SET ${sets} WHERE id = ?`).run(...vals, id)
    return db.prepare('SELECT * FROM habits WHERE id = ?').get(id)
  }

  const archiveHabit = (id: number) => {
    db.prepare(`UPDATE habits SET archived_at = datetime('now') WHERE id = ?`).run(id)
  }

  const getCompletionsForDate = (date: string) => {
    return db.prepare(`
      SELECT hc.*, h.name, h.identity_statement, h.two_minute_version
      FROM habit_completions hc
      JOIN habits h ON h.id = hc.habit_id
      WHERE hc.date = ?
    `).all(date)
  }

  const setCompletion = (habitId: number, date: string, completed: boolean, satisfaction?: number, notes?: string) => {
    db.prepare(`
      INSERT INTO habit_completions (habit_id, date, completed, satisfaction, notes)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(habit_id, date) DO UPDATE SET
        completed = excluded.completed,
        satisfaction = excluded.satisfaction,
        notes = excluded.notes
    `).run(habitId, date, completed ? 1 : 0, satisfaction || null, notes || null)
  }

  const getStreakForHabit = (habitId: number, today: string) => {
    const completions = db.prepare(`
      SELECT date, completed FROM habit_completions
      WHERE habit_id = ? AND completed = 1
      ORDER BY date DESC
    `).all(habitId) as Array<{ date: string; completed: number }>

    let streak = 0
    let checkDate = new Date(today)

    for (const c of completions) {
      const d = new Date(c.date)
      const diff = Math.floor((checkDate.getTime() - d.getTime()) / 86400000)
      if (diff === 0 || diff === 1) {
        streak++
        checkDate = d
      } else {
        break
      }
    }
    return streak
  }

  const getHeatmapData = (habitId: number, startDate: string, endDate: string) => {
    return db.prepare(`
      SELECT date, completed, satisfaction FROM habit_completions
      WHERE habit_id = ? AND date >= ? AND date <= ?
      ORDER BY date ASC
    `).all(habitId, startDate, endDate)
  }

  const getTodayCompletionCount = (date: string) => {
    const total = (db.prepare('SELECT COUNT(*) as cnt FROM habits WHERE archived_at IS NULL').get() as any).cnt
    const done = (db.prepare(`
      SELECT COUNT(*) as cnt FROM habit_completions hc
      JOIN habits h ON h.id = hc.habit_id
      WHERE hc.date = ? AND hc.completed = 1 AND h.archived_at IS NULL
    `).get(date) as any).cnt
    return { total, done }
  }

  return {
    getAllHabits,
    createHabit,
    updateHabit,
    archiveHabit,
    getCompletionsForDate,
    setCompletion,
    getStreakForHabit,
    getHeatmapData,
    getTodayCompletionCount,
  }
}
