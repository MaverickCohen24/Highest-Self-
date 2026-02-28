import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import Database from 'better-sqlite3'
import { initializeDatabase } from './db/schema'
import { getDailyQueries } from './db/queries/daily'
import { getHabitQueries } from './db/queries/habits'
import { getMasteryQueries } from './db/queries/mastery'
import { getProtocolQueries } from './db/queries/protocols'
import { getCreativeQueries } from './db/queries/creative'
import { getReflectionQueries } from './db/queries/reflections'

const isDev = !app.isPackaged

let db: Database.Database
let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: '#0f0f0f',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

function initDB() {
  const dbPath = join(app.getPath('userData'), 'journal.db')
  db = new Database(dbPath)
  initializeDatabase(db)

  const daily = getDailyQueries(db)
  const habits = getHabitQueries(db)
  const mastery = getMasteryQueries(db)
  const protocols = getProtocolQueries(db)
  const creative = getCreativeQueries(db)
  const reflections = getReflectionQueries(db)

  // ── Daily ──────────────────────────────────────────────
  ipcMain.handle('daily:getOrCreate', (_, date: string) => daily.getOrCreateEntry(date))
  ipcMain.handle('daily:getToday', (_, date: string) => daily.getTodayEntry(date))
  ipcMain.handle('daily:updateEntry', (_, id: number, data: Record<string, any>) => daily.updateEntry(id, data))
  ipcMain.handle('daily:saveMorning', (_, entryId: number, data: Record<string, any>) => daily.saveMorningLog(entryId, data))
  ipcMain.handle('daily:getMorning', (_, entryId: number) => daily.getMorningLog(entryId))
  ipcMain.handle('daily:saveEvening', (_, entryId: number, data: Record<string, any>) => daily.saveEveningLog(entryId, data))
  ipcMain.handle('daily:getEvening', (_, entryId: number) => daily.getEveningLog(entryId))
  ipcMain.handle('daily:getRecent', (_, limit?: number) => daily.getRecentEntries(limit))

  // ── Habits ─────────────────────────────────────────────
  ipcMain.handle('habits:getAll', () => habits.getAllHabits())
  ipcMain.handle('habits:create', (_, data) => habits.createHabit(data))
  ipcMain.handle('habits:update', (_, id: number, data) => habits.updateHabit(id, data))
  ipcMain.handle('habits:archive', (_, id: number) => habits.archiveHabit(id))
  ipcMain.handle('habits:getCompletions', (_, date: string) => habits.getCompletionsForDate(date))
  ipcMain.handle('habits:setCompletion', (_, habitId: number, date: string, completed: boolean, satisfaction?: number, notes?: string) =>
    habits.setCompletion(habitId, date, completed, satisfaction, notes))
  ipcMain.handle('habits:getStreak', (_, habitId: number, today: string) => habits.getStreakForHabit(habitId, today))
  ipcMain.handle('habits:getHeatmap', (_, habitId: number, startDate: string, endDate: string) =>
    habits.getHeatmapData(habitId, startDate, endDate))
  ipcMain.handle('habits:todayCount', (_, date: string) => habits.getTodayCompletionCount(date))

  // ── Mastery ────────────────────────────────────────────
  ipcMain.handle('mastery:getLifeTask', () => mastery.getLifeTask())
  ipcMain.handle('mastery:setLifeTask', (_, statement: string) => mastery.setLifeTask(statement))
  ipcMain.handle('mastery:getAllSkills', () => mastery.getAllSkills())
  ipcMain.handle('mastery:createSkill', (_, data) => mastery.createSkill(data))
  ipcMain.handle('mastery:updateSkill', (_, id: number, data) => mastery.updateSkill(id, data))
  ipcMain.handle('mastery:logSession', (_, data) => mastery.logMasterySession(data))
  ipcMain.handle('mastery:getSessions', (_, skillId: number) => mastery.getSessionsForSkill(skillId))
  ipcMain.handle('mastery:weeklyHours', (_, weekStart: string, weekEnd: string) =>
    mastery.getWeeklyMasteryHours(weekStart, weekEnd))

  // ── Protocols ──────────────────────────────────────────
  ipcMain.handle('protocols:logSleep', (_, data) => protocols.logSleep(data))
  ipcMain.handle('protocols:getSleep', (_, date: string) => protocols.getSleepLog(date))
  ipcMain.handle('protocols:getRecentSleep', (_, limit?: number) => protocols.getRecentSleepLogs(limit))
  ipcMain.handle('protocols:logWorkout', (_, data) => protocols.logWorkout(data))
  ipcMain.handle('protocols:getWorkouts', (_, date: string) => protocols.getWorkoutsForDate(date))
  ipcMain.handle('protocols:getRecentWorkouts', (_, limit?: number) => protocols.getRecentWorkouts(limit))
  ipcMain.handle('protocols:weeklyScore', (_, weekStart: string, weekEnd: string) =>
    protocols.getWeeklyProtocolScore(weekStart, weekEnd))

  // ── Creative ───────────────────────────────────────────
  ipcMain.handle('creative:saveEntry', (_, data) => creative.saveCreativeEntry(data))
  ipcMain.handle('creative:updateEntry', (_, id: number, data) => creative.updateCreativeEntry(id, data))
  ipcMain.handle('creative:getForDate', (_, date: string) => creative.getEntriesForDate(date))
  ipcMain.handle('creative:getRecent', (_, limit?: number) => creative.getRecentEntries(limit))
  ipcMain.handle('creative:getProjects', () => creative.getAllProjects())
  ipcMain.handle('creative:createProject', (_, title: string, description?: string) =>
    creative.createProject(title, description))
  ipcMain.handle('creative:updateProject', (_, id: number, data) => creative.updateProject(id, data))
  ipcMain.handle('creative:addIdea', (_, content: string, projectId?: number) =>
    creative.addQuickIdea(content, projectId))
  ipcMain.handle('creative:getIdeas', (_, limit?: number) => creative.getRecentIdeas(limit))

  // ── Reflections ────────────────────────────────────────
  ipcMain.handle('reflections:save', (_, data) => reflections.saveReflection(data))
  ipcMain.handle('reflections:update', (_, id: number, data) => reflections.updateReflection(id, data))
  ipcMain.handle('reflections:getForDate', (_, date: string) => reflections.getReflectionsForDate(date))
  ipcMain.handle('reflections:search', (_, query: string) => reflections.searchReflections(query))
  ipcMain.handle('reflections:getRecent', (_, limit?: number) => reflections.getRecentReflections(limit))
  ipcMain.handle('reflections:getTags', () => reflections.getAllPatternTags())
  ipcMain.handle('reflections:getWeeklyReview', (_, weekStart: string) => reflections.getWeeklyReview(weekStart))
  ipcMain.handle('reflections:saveWeeklyReview', (_, weekStart: string, data) =>
    reflections.saveWeeklyReview(weekStart, data))
  ipcMain.handle('reflections:getIdentity', () => reflections.getIdentityStatements())
  ipcMain.handle('reflections:addIdentity', (_, content: string) => reflections.addIdentityStatement(content))
}

app.whenReady().then(() => {
  initDB()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
