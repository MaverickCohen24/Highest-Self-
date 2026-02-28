import Database from 'better-sqlite3'

export function getMasteryQueries(db: Database.Database) {
  const getLifeTask = () => {
    return db.prepare('SELECT * FROM life_task ORDER BY created_at DESC LIMIT 1').get()
  }

  const setLifeTask = (statement: string) => {
    db.prepare('INSERT INTO life_task (statement) VALUES (?)').run(statement)
    return db.prepare('SELECT * FROM life_task ORDER BY created_at DESC LIMIT 1').get()
  }

  const getAllSkills = () => {
    return db.prepare(`
      SELECT s.*,
        COALESCE(SUM(ms.minutes), 0) as total_minutes,
        COUNT(ms.id) as session_count
      FROM skills s
      LEFT JOIN mastery_sessions ms ON ms.skill_id = s.id
      GROUP BY s.id
      ORDER BY s.created_at ASC
    `).all()
  }

  const createSkill = (data: {
    name: string
    life_task_connection?: string
    phase?: string
  }) => {
    return db.prepare(`
      INSERT INTO skills (name, life_task_connection, phase) VALUES (?, ?, ?)
      RETURNING *
    `).get(data.name, data.life_task_connection || null, data.phase || 'Apprentice')
  }

  const updateSkill = (id: number, data: Record<string, any>) => {
    const keys = Object.keys(data)
    const sets = keys.map(k => `${k} = ?`).join(', ')
    const vals = keys.map(k => data[k])
    db.prepare(`UPDATE skills SET ${sets} WHERE id = ?`).run(...vals, id)
    return db.prepare('SELECT * FROM skills WHERE id = ?').get(id)
  }

  const logMasterySession = (data: {
    skill_id: number
    date: string
    minutes: number
    breakthrough?: string
    obstacle?: string
    mentor_notes?: string
  }) => {
    return db.prepare(`
      INSERT INTO mastery_sessions (skill_id, date, minutes, breakthrough, obstacle, mentor_notes)
      VALUES (?, ?, ?, ?, ?, ?)
      RETURNING *
    `).get(
      data.skill_id, data.date, data.minutes,
      data.breakthrough || null, data.obstacle || null, data.mentor_notes || null
    )
  }

  const getSessionsForSkill = (skillId: number) => {
    return db.prepare(`
      SELECT * FROM mastery_sessions WHERE skill_id = ? ORDER BY date DESC
    `).all(skillId)
  }

  const getWeeklyMasteryHours = (weekStart: string, weekEnd: string) => {
    const result = db.prepare(`
      SELECT COALESCE(SUM(minutes), 0) as total_minutes
      FROM mastery_sessions
      WHERE date >= ? AND date <= ?
    `).get(weekStart, weekEnd) as any
    return (result?.total_minutes || 0) / 60
  }

  return {
    getLifeTask,
    setLifeTask,
    getAllSkills,
    createSkill,
    updateSkill,
    logMasterySession,
    getSessionsForSkill,
    getWeeklyMasteryHours,
  }
}
