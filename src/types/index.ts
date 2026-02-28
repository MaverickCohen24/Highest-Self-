export interface DailyEntry {
  id: number
  date: string
  morning_completed: 0 | 1
  evening_completed: 0 | 1
  mood: number | null
  energy: number | null
  created_at: string
}

export interface MorningLog {
  id: number
  entry_id: number
  wake_time: string | null
  sunlight_minutes: number
  caffeine_delayed_90min: 0 | 1
  cold_exposure: 0 | 1
  meditation_minutes: number
  exercise_done: 0 | 1
  exercise_type: string | null
  exercise_duration: number | null
  intention: string | null
  identity_affirmation: string | null
  creative_observation: string | null
  top3: string | null
}

export interface EveningLog {
  id: number
  entry_id: number
  wins: string | null
  lessons: string | null
  owned_failure: string | null
  emotional_pattern: string | null
  shadow_insight: string | null
  creative_capture: string | null
  tomorrow_focus: string | null
  sleep_target_time: string | null
}

export interface Habit {
  id: number
  name: string
  identity_statement: string | null
  cue: string | null
  craving: string | null
  response: string | null
  reward: string | null
  two_minute_version: string | null
  frequency: string
  archived_at: string | null
  created_at: string
}

export interface HabitCompletion {
  id: number
  habit_id: number
  date: string
  completed: 0 | 1
  satisfaction: number | null
  notes: string | null
}

export interface HabitWithCompletion extends Habit {
  completed: 0 | 1
  satisfaction: number | null
  notes: string | null
  streak?: number
}

export interface Workout {
  id: number
  date: string
  type: string
  galpin_adaptation: string | null
  duration_min: number | null
  intensity: number | null
  notes: string | null
}

export interface SleepLog {
  id: number
  date: string
  bedtime: string | null
  wake_time: string | null
  quality_1_10: number | null
  notes: string | null
}

export interface Skill {
  id: number
  name: string
  life_task_connection: string | null
  phase: 'Apprentice' | 'Active Mastery' | 'True Mastery'
  created_at: string
  total_minutes: number
  session_count: number
}

export interface MasterySession {
  id: number
  skill_id: number
  date: string
  minutes: number
  breakthrough: string | null
  obstacle: string | null
  mentor_notes: string | null
}

export interface CreativeEntry {
  id: number
  date: string
  prompt: string | null
  content: string | null
  medium: string | null
  observations: string | null
  created_at: string
}

export interface CreativeProject {
  id: number
  title: string
  description: string | null
  status: string
  created_at: string
  idea_count: number
}

export interface QuickIdea {
  id: number
  content: string
  project_id: number | null
  project_title?: string | null
  created_at: string
}

export interface Reflection {
  id: number
  date: string
  prompt_type: string | null
  content: string | null
  law_reference: string | null
  pattern_tag: string | null
  created_at: string
}

export interface WeeklyReview {
  id: number
  week_start: string
  wins: string | null
  patterns: string | null
  protocol_score: number | null
  habit_score: number | null
  mastery_hours: number | null
  creative_output: string | null
  strategic_lesson: string | null
  identity_evolution: string | null
  created_at: string
}

export interface IdentityStatement {
  id: number
  content: string
  is_active: 0 | 1
  created_at: string
}

export interface LifeTask {
  id: number
  statement: string
  created_at: string
}

export type GalpinAdaptation =
  | 'Strength'
  | 'Hypertrophy'
  | 'Power'
  | 'Speed'
  | 'VO2 Max'
  | 'Lactate Threshold'
  | 'Muscular Endurance'
  | 'Long Slow Distance'
  | 'Skill'

export type MasteryPhase = 'Apprentice' | 'Active Mastery' | 'True Mastery'

// Window API type
declare global {
  interface Window {
    api: {
      daily: {
        getOrCreate: (date: string) => Promise<DailyEntry>
        getToday: (date: string) => Promise<DailyEntry | null>
        updateEntry: (id: number, data: Partial<DailyEntry>) => Promise<DailyEntry>
        saveMorning: (entryId: number, data: Partial<MorningLog>) => Promise<MorningLog>
        getMorning: (entryId: number) => Promise<MorningLog | null>
        saveEvening: (entryId: number, data: Partial<EveningLog>) => Promise<EveningLog>
        getEvening: (entryId: number) => Promise<EveningLog | null>
        getRecent: (limit?: number) => Promise<DailyEntry[]>
      }
      habits: {
        getAll: () => Promise<Habit[]>
        create: (data: Partial<Habit>) => Promise<Habit>
        update: (id: number, data: Partial<Habit>) => Promise<Habit>
        archive: (id: number) => Promise<void>
        getCompletions: (date: string) => Promise<HabitWithCompletion[]>
        setCompletion: (habitId: number, date: string, completed: boolean, satisfaction?: number, notes?: string) => Promise<void>
        getStreak: (habitId: number, today: string) => Promise<number>
        getHeatmap: (habitId: number, startDate: string, endDate: string) => Promise<HabitCompletion[]>
        todayCount: (date: string) => Promise<{ total: number; done: number }>
      }
      mastery: {
        getLifeTask: () => Promise<LifeTask | null>
        setLifeTask: (statement: string) => Promise<LifeTask>
        getAllSkills: () => Promise<Skill[]>
        createSkill: (data: Partial<Skill>) => Promise<Skill>
        updateSkill: (id: number, data: Partial<Skill>) => Promise<Skill>
        logSession: (data: Partial<MasterySession>) => Promise<MasterySession>
        getSessions: (skillId: number) => Promise<MasterySession[]>
        weeklyHours: (weekStart: string, weekEnd: string) => Promise<number>
      }
      protocols: {
        logSleep: (data: Partial<SleepLog>) => Promise<SleepLog>
        getSleep: (date: string) => Promise<SleepLog | null>
        getRecentSleep: (limit?: number) => Promise<SleepLog[]>
        logWorkout: (data: Partial<Workout>) => Promise<Workout>
        getWorkouts: (date: string) => Promise<Workout[]>
        getRecentWorkouts: (limit?: number) => Promise<Workout[]>
        weeklyScore: (weekStart: string, weekEnd: string) => Promise<{ sleepDays: number; workoutDays: number; meditationDays: number }>
      }
      creative: {
        saveEntry: (data: Partial<CreativeEntry>) => Promise<CreativeEntry>
        updateEntry: (id: number, data: Partial<CreativeEntry>) => Promise<CreativeEntry>
        getForDate: (date: string) => Promise<CreativeEntry[]>
        getRecent: (limit?: number) => Promise<CreativeEntry[]>
        getProjects: () => Promise<CreativeProject[]>
        createProject: (title: string, description?: string) => Promise<CreativeProject>
        updateProject: (id: number, data: Partial<CreativeProject>) => Promise<CreativeProject>
        addIdea: (content: string, projectId?: number) => Promise<QuickIdea>
        getIdeas: (limit?: number) => Promise<QuickIdea[]>
      }
      reflections: {
        save: (data: Partial<Reflection>) => Promise<Reflection>
        update: (id: number, data: Partial<Reflection>) => Promise<Reflection>
        getForDate: (date: string) => Promise<Reflection[]>
        search: (query: string) => Promise<Reflection[]>
        getRecent: (limit?: number) => Promise<Reflection[]>
        getTags: () => Promise<Array<{ pattern_tag: string }>>
        getWeeklyReview: (weekStart: string) => Promise<WeeklyReview | null>
        saveWeeklyReview: (weekStart: string, data: Partial<WeeklyReview>) => Promise<WeeklyReview>
        getIdentity: () => Promise<IdentityStatement[]>
        addIdentity: (content: string) => Promise<IdentityStatement>
      }
    }
  }
}
