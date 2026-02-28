import { useState } from 'react'
import { Plus, Flame, Check, Archive, ChevronDown, ChevronUp } from 'lucide-react'
import { useHabitStore } from '../../stores/habitStore'
import { Habit, HabitWithCompletion } from '../../types'
import { SectionWrapper } from '../layout/SectionWrapper'
import { HabitCard } from './HabitCard'
import { HabitForm } from './HabitForm'

export function HabitTracker() {
  const { habits, completions, streaks, toggleCompletion, createHabit } = useHabitStore()
  const [showForm, setShowForm] = useState(false)

  const withCompletion = habits.map(h => {
    const c = completions.find(c => c.id === h.id || (c as any).habit_id === h.id)
    return {
      ...h,
      completed: c?.completed ?? 0,
      satisfaction: c?.satisfaction ?? null,
      notes: c?.notes ?? null,
      streak: streaks[h.id] || 0,
    } as HabitWithCompletion & { streak: number }
  })

  const done = withCompletion.filter(h => h.completed)
  const pending = withCompletion.filter(h => !h.completed)

  return (
    <SectionWrapper
      title="Habit Tracker"
      subtitle="Atomic Habits — casting votes for who you're becoming"
      action={
        <button className="btn-primary flex items-center gap-1.5" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" /> New Habit
        </button>
      }
    >
      {showForm && (
        <HabitForm
          onSave={async (data) => { await createHabit(data); setShowForm(false) }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {habits.length === 0 && !showForm && (
        <div className="flex flex-col items-center justify-center h-48 text-center">
          <Flame className="w-8 h-8 text-text-muted mb-3" strokeWidth={1} />
          <p className="text-text-secondary text-sm">No habits yet.</p>
          <p className="text-text-muted text-xs mt-1">Add your first habit to start building your identity.</p>
        </div>
      )}

      {pending.length > 0 && (
        <div className="space-y-2 mb-6">
          <p className="section-title">To Do ({pending.length})</p>
          {pending.map(h => (
            <HabitCard
              key={h.id}
              habit={h}
              onToggle={(completed, satisfaction) => toggleCompletion(h.id, completed, satisfaction)}
            />
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div className="space-y-2">
          <p className="section-title">Completed ({done.length})</p>
          {done.map(h => (
            <HabitCard
              key={h.id}
              habit={h}
              onToggle={(completed, satisfaction) => toggleCompletion(h.id, completed, satisfaction)}
            />
          ))}
        </div>
      )}
    </SectionWrapper>
  )
}
