import Database from 'better-sqlite3'

export function getDailyQueries(db: Database.Database) {
  const getOrCreateEntryTx = db.transaction((date: string) => {
    let entry = db.prepare('SELECT * FROM daily_entries WHERE date = ?').get(date) as any
    if (!entry) {
      const result = db.prepare(
        'INSERT INTO daily_entries (date) VALUES (?) RETURNING *'
      ).get(date) as any
      entry = result
    }
    return entry
  })
  const getOrCreateEntry = (date: string) => getOrCreateEntryTx(date)

  const getTodayEntry = (date: string) => {
    return db.prepare('SELECT * FROM daily_entries WHERE date = ?').get(date)
  }

  const updateEntry = (id: number, data: Record<string, any>) => {
    const keys = Object.keys(data)
    const sets = keys.map(k => `${k} = ?`).join(', ')
    const vals = keys.map(k => data[k])
    db.prepare(`UPDATE daily_entries SET ${sets} WHERE id = ?`).run(...vals, id)
    return db.prepare('SELECT * FROM daily_entries WHERE id = ?').get(id)
  }

  const saveMorningLog = (entryId: number, data: Record<string, any>) => {
    const existing = db.prepare('SELECT id FROM morning_logs WHERE entry_id = ?').get(entryId)
    if (existing) {
      const keys = Object.keys(data)
      const sets = keys.map(k => `${k} = ?`).join(', ')
      const vals = keys.map(k => data[k])
      db.prepare(`UPDATE morning_logs SET ${sets} WHERE entry_id = ?`).run(...vals, entryId)
    } else {
      const cols = ['entry_id', ...Object.keys(data)].join(', ')
      const placeholders = ['?', ...Object.keys(data).map(() => '?')].join(', ')
      const vals = [entryId, ...Object.values(data)]
      db.prepare(`INSERT INTO morning_logs (${cols}) VALUES (${placeholders})`).run(...vals)
    }
    db.prepare('UPDATE daily_entries SET morning_completed = 1 WHERE id = ?').run(entryId)
    return db.prepare('SELECT * FROM morning_logs WHERE entry_id = ?').get(entryId)
  }

  const getMorningLog = (entryId: number) => {
    return db.prepare('SELECT * FROM morning_logs WHERE entry_id = ?').get(entryId)
  }

  const saveEveningLog = (entryId: number, data: Record<string, any>) => {
    const existing = db.prepare('SELECT id FROM evening_logs WHERE entry_id = ?').get(entryId)
    if (existing) {
      const keys = Object.keys(data)
      const sets = keys.map(k => `${k} = ?`).join(', ')
      const vals = keys.map(k => data[k])
      db.prepare(`UPDATE evening_logs SET ${sets} WHERE entry_id = ?`).run(...vals, entryId)
    } else {
      const cols = ['entry_id', ...Object.keys(data)].join(', ')
      const placeholders = ['?', ...Object.keys(data).map(() => '?')].join(', ')
      const vals = [entryId, ...Object.values(data)]
      db.prepare(`INSERT INTO evening_logs (${cols}) VALUES (${placeholders})`).run(...vals)
    }
    db.prepare('UPDATE daily_entries SET evening_completed = 1 WHERE id = ?').run(entryId)
    return db.prepare('SELECT * FROM evening_logs WHERE entry_id = ?').get(entryId)
  }

  const getEveningLog = (entryId: number) => {
    return db.prepare('SELECT * FROM evening_logs WHERE entry_id = ?').get(entryId)
  }

  const getRecentEntries = (limit: number = 30) => {
    return db.prepare(`
      SELECT de.*, ml.intention, el.tomorrow_focus
      FROM daily_entries de
      LEFT JOIN morning_logs ml ON ml.entry_id = de.id
      LEFT JOIN evening_logs el ON el.entry_id = de.id
      ORDER BY de.date DESC
      LIMIT ?
    `).all(limit)
  }

  return {
    getOrCreateEntry,
    getTodayEntry,
    updateEntry,
    saveMorningLog,
    getMorningLog,
    saveEveningLog,
    getEveningLog,
    getRecentEntries,
  }
}
