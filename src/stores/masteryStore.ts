import { create } from 'zustand'
import { Skill, MasterySession, LifeTask } from '../types'

interface MasteryState {
  lifeTask: LifeTask | null
  skills: Skill[]
  sessions: Record<number, MasterySession[]>
  loading: boolean
  initialize: () => Promise<void>
  setLifeTask: (statement: string) => Promise<void>
  createSkill: (data: Partial<Skill>) => Promise<void>
  updateSkill: (id: number, data: Partial<Skill>) => Promise<void>
  logSession: (data: Partial<MasterySession>) => Promise<void>
  loadSessions: (skillId: number) => Promise<void>
}

export const useMasteryStore = create<MasteryState>((set, get) => ({
  lifeTask: null,
  skills: [],
  sessions: {},
  loading: false,

  initialize: async () => {
    set({ loading: true })
    const [lifeTask, skills] = await Promise.all([
      window.api.mastery.getLifeTask(),
      window.api.mastery.getAllSkills(),
    ])
    set({ lifeTask, skills, loading: false })
  },

  setLifeTask: async (statement) => {
    const lifeTask = await window.api.mastery.setLifeTask(statement)
    set({ lifeTask })
  },

  createSkill: async (data) => {
    await window.api.mastery.createSkill(data)
    const skills = await window.api.mastery.getAllSkills()
    set({ skills })
  },

  updateSkill: async (id, data) => {
    await window.api.mastery.updateSkill(id, data)
    const skills = await window.api.mastery.getAllSkills()
    set({ skills })
  },

  logSession: async (data) => {
    await window.api.mastery.logSession(data)
    const skills = await window.api.mastery.getAllSkills()
    if (data.skill_id) {
      const sessions = await window.api.mastery.getSessions(data.skill_id)
      set((state) => ({
        skills,
        sessions: { ...state.sessions, [data.skill_id!]: sessions }
      }))
    } else {
      set({ skills })
    }
  },

  loadSessions: async (skillId) => {
    const sessions = await window.api.mastery.getSessions(skillId)
    set((state) => ({ sessions: { ...state.sessions, [skillId]: sessions } }))
  },
}))
