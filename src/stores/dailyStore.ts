import { create } from 'zustand'
import { DailyEntry, MorningLog, EveningLog } from '../types'
import { today } from '../utils/date'

interface DailyState {
  entry: DailyEntry | null
  morningLog: MorningLog | null
  eveningLog: EveningLog | null
  loading: boolean
  initialize: () => Promise<void>
  saveMorning: (data: Partial<MorningLog>) => Promise<void>
  saveEvening: (data: Partial<EveningLog>) => Promise<void>
}

export const useDailyStore = create<DailyState>((set, get) => ({
  entry: null,
  morningLog: null,
  eveningLog: null,
  loading: false,

  initialize: async () => {
    set({ loading: true })
    const date = today()
    const entry = await window.api.daily.getOrCreate(date)
    const morningLog = entry ? await window.api.daily.getMorning(entry.id) : null
    const eveningLog = entry ? await window.api.daily.getEvening(entry.id) : null
    set({ entry, morningLog, eveningLog, loading: false })
  },

  saveMorning: async (data) => {
    const { entry } = get()
    if (!entry) return
    const morningLog = await window.api.daily.saveMorning(entry.id, data)
    const updated = await window.api.daily.getToday(today())
    set({ morningLog, entry: updated || get().entry })
  },

  saveEvening: async (data) => {
    const { entry } = get()
    if (!entry) return
    const eveningLog = await window.api.daily.saveEvening(entry.id, data)
    const updated = await window.api.daily.getToday(today())
    set({ eveningLog, entry: updated || get().entry })
  },
}))
