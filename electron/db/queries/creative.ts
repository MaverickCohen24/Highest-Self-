import Database from 'better-sqlite3'

export function getCreativeQueries(db: Database.Database) {
  const saveCreativeEntry = (data: {
    date: string
    prompt?: string
    content?: string
    medium?: string
    observations?: string
  }) => {
    return db.prepare(`
      INSERT INTO creative_entries (date, prompt, content, medium, observations)
      VALUES (?, ?, ?, ?, ?)
      RETURNING *
    `).get(data.date, data.prompt || null, data.content || null, data.medium || null, data.observations || null)
  }

  const updateCreativeEntry = (id: number, data: Record<string, any>) => {
    const keys = Object.keys(data)
    const sets = keys.map(k => `${k} = ?`).join(', ')
    const vals = keys.map(k => data[k])
    db.prepare(`UPDATE creative_entries SET ${sets} WHERE id = ?`).run(...vals, id)
    return db.prepare('SELECT * FROM creative_entries WHERE id = ?').get(id)
  }

  const getEntriesForDate = (date: string) => {
    return db.prepare('SELECT * FROM creative_entries WHERE date = ? ORDER BY created_at ASC').all(date)
  }

  const getRecentEntries = (limit: number = 20) => {
    return db.prepare('SELECT * FROM creative_entries ORDER BY created_at DESC LIMIT ?').all(limit)
  }

  const getAllProjects = () => {
    return db.prepare(`
      SELECT cp.*, COUNT(qi.id) as idea_count
      FROM creative_projects cp
      LEFT JOIN quick_ideas qi ON qi.project_id = cp.id
      WHERE cp.status != 'archived'
      GROUP BY cp.id
      ORDER BY cp.created_at DESC
    `).all()
  }

  const createProject = (title: string, description?: string) => {
    return db.prepare(`
      INSERT INTO creative_projects (title, description) VALUES (?, ?)
      RETURNING *
    `).get(title, description || null)
  }

  const updateProject = (id: number, data: Record<string, any>) => {
    const keys = Object.keys(data)
    const sets = keys.map(k => `${k} = ?`).join(', ')
    const vals = keys.map(k => data[k])
    db.prepare(`UPDATE creative_projects SET ${sets} WHERE id = ?`).run(...vals, id)
    return db.prepare('SELECT * FROM creative_projects WHERE id = ?').get(id)
  }

  const addQuickIdea = (content: string, projectId?: number) => {
    return db.prepare(`
      INSERT INTO quick_ideas (content, project_id) VALUES (?, ?)
      RETURNING *
    `).get(content, projectId || null)
  }

  const getRecentIdeas = (limit: number = 20) => {
    return db.prepare(`
      SELECT qi.*, cp.title as project_title
      FROM quick_ideas qi
      LEFT JOIN creative_projects cp ON cp.id = qi.project_id
      ORDER BY qi.created_at DESC
      LIMIT ?
    `).all(limit)
  }

  return {
    saveCreativeEntry,
    updateCreativeEntry,
    getEntriesForDate,
    getRecentEntries,
    getAllProjects,
    createProject,
    updateProject,
    addQuickIdea,
    getRecentIdeas,
  }
}
