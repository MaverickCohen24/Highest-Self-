import { contextBridge, ipcRenderer } from 'electron'

const invoke = (channel: string, ...args: any[]) => ipcRenderer.invoke(channel, ...args)

contextBridge.exposeInMainWorld('api', {
  daily: {
    getOrCreate: (date: string) => invoke('daily:getOrCreate', date),
    getToday: (date: string) => invoke('daily:getToday', date),
    updateEntry: (id: number, data: any) => invoke('daily:updateEntry', id, data),
    saveMorning: (entryId: number, data: any) => invoke('daily:saveMorning', entryId, data),
    getMorning: (entryId: number) => invoke('daily:getMorning', entryId),
    saveEvening: (entryId: number, data: any) => invoke('daily:saveEvening', entryId, data),
    getEvening: (entryId: number) => invoke('daily:getEvening', entryId),
    getRecent: (limit?: number) => invoke('daily:getRecent', limit),
  },
  habits: {
    getAll: () => invoke('habits:getAll'),
    create: (data: any) => invoke('habits:create', data),
    update: (id: number, data: any) => invoke('habits:update', id, data),
    archive: (id: number) => invoke('habits:archive', id),
    getCompletions: (date: string) => invoke('habits:getCompletions', date),
    setCompletion: (habitId: number, date: string, completed: boolean, satisfaction?: number, notes?: string) =>
      invoke('habits:setCompletion', habitId, date, completed, satisfaction, notes),
    getStreak: (habitId: number, today: string) => invoke('habits:getStreak', habitId, today),
    getHeatmap: (habitId: number, startDate: string, endDate: string) =>
      invoke('habits:getHeatmap', habitId, startDate, endDate),
    todayCount: (date: string) => invoke('habits:todayCount', date),
  },
  mastery: {
    getLifeTask: () => invoke('mastery:getLifeTask'),
    setLifeTask: (statement: string) => invoke('mastery:setLifeTask', statement),
    getAllSkills: () => invoke('mastery:getAllSkills'),
    createSkill: (data: any) => invoke('mastery:createSkill', data),
    updateSkill: (id: number, data: any) => invoke('mastery:updateSkill', id, data),
    logSession: (data: any) => invoke('mastery:logSession', data),
    getSessions: (skillId: number) => invoke('mastery:getSessions', skillId),
    weeklyHours: (weekStart: string, weekEnd: string) => invoke('mastery:weeklyHours', weekStart, weekEnd),
  },
  protocols: {
    logSleep: (data: any) => invoke('protocols:logSleep', data),
    getSleep: (date: string) => invoke('protocols:getSleep', date),
    getRecentSleep: (limit?: number) => invoke('protocols:getRecentSleep', limit),
    logWorkout: (data: any) => invoke('protocols:logWorkout', data),
    getWorkouts: (date: string) => invoke('protocols:getWorkouts', date),
    getRecentWorkouts: (limit?: number) => invoke('protocols:getRecentWorkouts', limit),
    weeklyScore: (weekStart: string, weekEnd: string) => invoke('protocols:weeklyScore', weekStart, weekEnd),
  },
  creative: {
    saveEntry: (data: any) => invoke('creative:saveEntry', data),
    updateEntry: (id: number, data: any) => invoke('creative:updateEntry', id, data),
    getForDate: (date: string) => invoke('creative:getForDate', date),
    getRecent: (limit?: number) => invoke('creative:getRecent', limit),
    getProjects: () => invoke('creative:getProjects'),
    createProject: (title: string, description?: string) => invoke('creative:createProject', title, description),
    updateProject: (id: number, data: any) => invoke('creative:updateProject', id, data),
    addIdea: (content: string, projectId?: number) => invoke('creative:addIdea', content, projectId),
    getIdeas: (limit?: number) => invoke('creative:getIdeas', limit),
  },
  reflections: {
    save: (data: any) => invoke('reflections:save', data),
    update: (id: number, data: any) => invoke('reflections:update', id, data),
    getForDate: (date: string) => invoke('reflections:getForDate', date),
    search: (query: string) => invoke('reflections:search', query),
    getRecent: (limit?: number) => invoke('reflections:getRecent', limit),
    getTags: () => invoke('reflections:getTags'),
    getWeeklyReview: (weekStart: string) => invoke('reflections:getWeeklyReview', weekStart),
    saveWeeklyReview: (weekStart: string, data: any) => invoke('reflections:saveWeeklyReview', weekStart, data),
    getIdentity: () => invoke('reflections:getIdentity'),
    addIdentity: (content: string) => invoke('reflections:addIdentity', content),
  },
})
