import { create } from 'zustand'
import { Habit, HabitWithCompletion } from '../types'
import { today } from '../utils/date'

interface HabitState {
  habits: Habit[]
  completions: HabitWithCompletion[]
  streaks: Record<number, number>
  loading: boolean
  initialize: () => Promise<void>
  createHabit: (data: Partial<Habit>) => Promise<void>
  updateHabit: (id: number, data: Partial<Habit>) => Promise<void>
  archiveHabit: (id: number) => Promise<void>
  toggleCompletion: (habitId: number, completed: boolean, satisfaction?: number) => Promise<void>
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  completions: [],
  streaks: {},
  loading: false,

  initialize: async () => {
    set({ loading: true })
    const date = today()
    const [habits, completions] = await Promise.all([
      window.api.habits.getAll(),
      window.api.habits.getCompletions(date),
    ])

    const streaks: Record<number, number> = {}
    await Promise.all(
      habits.map(async (h) => {
        streaks[h.id] = await window.api.habits.getStreak(h.id, date)
      })
    )

    set({ habits, completions, streaks, loading: false })
  },

  createHabit: async (data) => {
    await window.api.habits.create(data)
    await get().initialize()
  },

  updateHabit: async (id, data) => {
    await window.api.habits.update(id, data)
    await get().initialize()
  },

  archiveHabit: async (id) => {
    await window.api.habits.archive(id)
    await get().initialize()
  },

  toggleCompletion: async (habitId, completed, satisfaction) => {
    const date = today()
    await window.api.habits.setCompletion(habitId, date, completed, satisfaction)
    const completions = await window.api.habits.getCompletions(date)
    const streak = await window.api.habits.getStreak(habitId, date)
    set((state) => ({
      completions,
      streaks: { ...state.streaks, [habitId]: streak },
    }))
  },
}))
