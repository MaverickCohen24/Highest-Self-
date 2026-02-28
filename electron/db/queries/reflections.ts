import Database from 'better-sqlite3'

export function getReflectionQueries(db: Database.Database) {
  const saveReflection = (data: {
    date: string
    prompt_type?: string
    content?: string
    law_reference?: string
    pattern_tag?: string
  }) => {
    return db.prepare(`
      INSERT INTO reflections (date, prompt_type, content, law_reference, pattern_tag)
      VALUES (?, ?, ?, ?, ?)
      RETURNING *
    `).get(data.date, data.prompt_type || null, data.content || null, data.law_reference || null, data.pattern_tag || null)
  }

  const updateReflection = (id: number, data: Record<string, any>) => {
    const keys = Object.keys(data)
    const sets = keys.map(k => `${k} = ?`).join(', ')
    const vals = keys.map(k => data[k])
    db.prepare(`UPDATE reflections SET ${sets} WHERE id = ?`).run(...vals, id)
    return db.prepare('SELECT * FROM reflections WHERE id = ?').get(id)
  }

  const getReflectionsForDate = (date: string) => {
    return db.prepare('SELECT * FROM reflections WHERE date = ? ORDER BY created_at ASC').all(date)
  }

  const searchReflections = (query: string) => {
    return db.prepare(`
      SELECT * FROM reflections
      WHERE content LIKE ? OR pattern_tag LIKE ? OR law_reference LIKE ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(`%${query}%`, `%${query}%`, `%${query}%`)
  }

  const getRecentReflections = (limit: number = 20) => {
    return db.prepare(`
      SELECT * FROM reflections ORDER BY created_at DESC LIMIT ?
    `).all(limit)
  }

  const getAllPatternTags = () => {
    return db.prepare(`
      SELECT DISTINCT pattern_tag FROM reflections
      WHERE pattern_tag IS NOT NULL AND pattern_tag != ''
      ORDER BY pattern_tag ASC
    `).all()
  }

  const getWeeklyReview = (weekStart: string) => {
    return db.prepare('SELECT * FROM weekly_reviews WHERE week_start = ?').get(weekStart)
  }

  const saveWeeklyReview = (weekStart: string, data: Record<string, any>) => {
    const existing = db.prepare('SELECT id FROM weekly_reviews WHERE week_start = ?').get(weekStart)
    if (existing) {
      const keys = Object.keys(data)
      const sets = keys.map(k => `${k} = ?`).join(', ')
      const vals = keys.map(k => data[k])
      db.prepare(`UPDATE weekly_reviews SET ${sets} WHERE week_start = ?`).run(...vals, weekStart)
    } else {
      const cols = ['week_start', ...Object.keys(data)].join(', ')
      const placeholders = ['?', ...Object.keys(data).map(() => '?')].join(', ')
      const vals = [weekStart, ...Object.values(data)]
      db.prepare(`INSERT INTO weekly_reviews (${cols}) VALUES (${placeholders})`).run(...vals)
    }
    return db.prepare('SELECT * FROM weekly_reviews WHERE week_start = ?').get(weekStart)
  }

  const getIdentityStatements = () => {
    return db.prepare('SELECT * FROM identity_statements WHERE is_active = 1 ORDER BY created_at DESC').all()
  }

  const addIdentityStatement = (content: string) => {
    return db.prepare(`
      INSERT INTO identity_statements (content) VALUES (?) RETURNING *
    `).get(content)
  }

  return {
    saveReflection,
    updateReflection,
    getReflectionsForDate,
    searchReflections,
    getRecentReflections,
    getAllPatternTags,
    getWeeklyReview,
    saveWeeklyReview,
    getIdentityStatements,
    addIdentityStatement,
  }
}
