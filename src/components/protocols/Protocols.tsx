import { useState, useEffect } from 'react'
import { Moon, Dumbbell, Plus } from 'lucide-react'
import { SleepLog, Workout, GalpinAdaptation } from '../../types'
import { today } from '../../utils/date'
import { SectionWrapper } from '../layout/SectionWrapper'

const GALPIN_ADAPTATIONS: GalpinAdaptation[] = [
  'Strength', 'Hypertrophy', 'Power', 'Speed',
  'VO2 Max', 'Lactate Threshold', 'Muscular Endurance', 'Long Slow Distance', 'Skill'
]

const ADAPTATION_COLORS: Record<GalpinAdaptation, string> = {
  'Strength': 'text-red-400',
  'Hypertrophy': 'text-orange-400',
  'Power': 'text-yellow-400',
  'Speed': 'text-lime-400',
  'VO2 Max': 'text-cyan-400',
  'Lactate Threshold': 'text-blue-400',
  'Muscular Endurance': 'text-violet-400',
  'Long Slow Distance': 'text-pink-400',
  'Skill': 'text-amber-400',
}

export function Protocols() {
  const [sleepLog, setSleepLog] = useState<Partial<SleepLog>>({})
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [showWorkoutForm, setShowWorkoutForm] = useState(false)
  const [workoutForm, setWorkoutForm] = useState<{
    type: string; galpin_adaptation: GalpinAdaptation | ''; duration_min: string; intensity: string; notes: string
  }>({ type: '', galpin_adaptation: '', duration_min: '', intensity: '', notes: '' })
  const [saving, setSaving] = useState(false)

  const date = today()

  useEffect(() => {
    window.api.protocols.getSleep(date).then(s => { if (s) setSleepLog(s) })
    window.api.protocols.getWorkouts(date).then(setWorkouts)
  }, [])

  const saveSleep = async () => {
    setSaving(true)
    await window.api.protocols.logSleep({ date, ...sleepLog })
    setSaving(false)
  }

  const saveWorkout = async () => {
    if (!workoutForm.type) return
    const w = await window.api.protocols.logWorkout({
      date,
      type: workoutForm.type,
      galpin_adaptation: workoutForm.galpin_adaptation || undefined,
      duration_min: workoutForm.duration_min ? parseInt(workoutForm.duration_min) : undefined,
      intensity: workoutForm.intensity ? parseInt(workoutForm.intensity) : undefined,
      notes: workoutForm.notes || undefined,
    })
    setWorkouts(prev => [...prev, w])
    setShowWorkoutForm(false)
    setWorkoutForm({ type: '', galpin_adaptation: '', duration_min: '', intensity: '', notes: '' })
  }

  return (
    <SectionWrapper
      title="Physical Protocols"
      subtitle="Huberman · Galpin · Jocko — the body is the foundation"
    >
      <div className="space-y-6">
        {/* Sleep Log */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-accent-lavender" strokeWidth={1.5} />
            <h3 className="text-sm font-medium text-text-primary">Sleep Log</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-muted block mb-1">Bedtime</label>
              <input
                type="time"
                className="input-field"
                value={sleepLog.bedtime || ''}
                onChange={e => setSleepLog(p => ({ ...p, bedtime: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1">Wake time</label>
              <input
                type="time"
                className="input-field"
                value={sleepLog.wake_time || ''}
                onChange={e => setSleepLog(p => ({ ...p, wake_time: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-text-muted block mb-2">Sleep quality</label>
            <div className="flex gap-2">
              {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  onClick={() => setSleepLog(p => ({ ...p, quality_1_10: n }))}
                  className={`w-8 h-8 rounded-lg text-xs transition-all ${
                    sleepLog.quality_1_10 === n
                      ? 'bg-accent-lavender text-white font-bold'
                      : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <textarea
            className="textarea-field min-h-[60px]"
            placeholder="Notes (dreams, disruptions, recovery...)"
            value={sleepLog.notes || ''}
            onChange={e => setSleepLog(p => ({ ...p, notes: e.target.value }))}
          />

          <button className="btn-primary" onClick={saveSleep} disabled={saving}>
            {saving ? 'Saving…' : 'Save Sleep Log'}
          </button>
        </div>

        {/* Workout Log */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-accent-ember" strokeWidth={1.5} />
              <h3 className="text-sm font-medium text-text-primary">Training Log</h3>
            </div>
            <button
              className="btn-ghost flex items-center gap-1 text-xs"
              onClick={() => setShowWorkoutForm(t => !t)}
            >
              <Plus className="w-3.5 h-3.5" /> Log workout
            </button>
          </div>

          {/* Galpin adaptations reference */}
          <div className="flex flex-wrap gap-2">
            {GALPIN_ADAPTATIONS.map(a => (
              <span key={a} className={`text-[10px] px-2 py-0.5 bg-surface-3 rounded-full ${ADAPTATION_COLORS[a]}`}>
                {a}
              </span>
            ))}
          </div>

          {showWorkoutForm && (
            <div className="border border-surface-3 rounded-xl p-4 space-y-3 animate-fade-up">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-text-muted block mb-1">Type *</label>
                  <input
                    className="input-field"
                    placeholder="e.g. Deadlifts"
                    value={workoutForm.type}
                    onChange={e => setWorkoutForm(f => ({ ...f, type: e.target.value }))}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted block mb-1">Galpin Adaptation</label>
                  <select
                    className="input-field bg-surface-3"
                    value={workoutForm.galpin_adaptation}
                    onChange={e => setWorkoutForm(f => ({ ...f, galpin_adaptation: e.target.value as GalpinAdaptation }))}
                  >
                    <option value="">Select...</option>
                    {GALPIN_ADAPTATIONS.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-text-muted block mb-1">Duration (min)</label>
                  <input
                    type="number" className="input-field"
                    value={workoutForm.duration_min}
                    onChange={e => setWorkoutForm(f => ({ ...f, duration_min: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted block mb-1">Intensity (1-10)</label>
                  <input
                    type="number" min="1" max="10" className="input-field"
                    value={workoutForm.intensity}
                    onChange={e => setWorkoutForm(f => ({ ...f, intensity: e.target.value }))}
                  />
                </div>
              </div>
              <textarea
                className="textarea-field min-h-[60px]"
                placeholder="Notes..."
                value={workoutForm.notes}
                onChange={e => setWorkoutForm(f => ({ ...f, notes: e.target.value }))}
              />
              <div className="flex gap-2 justify-end">
                <button className="btn-ghost" onClick={() => setShowWorkoutForm(false)}>Cancel</button>
                <button className="btn-primary" onClick={saveWorkout}>Save</button>
              </div>
            </div>
          )}

          {workouts.length > 0 ? (
            <div className="space-y-2">
              {workouts.map(w => (
                <div key={w.id} className="flex items-center gap-3 bg-surface-3 rounded-lg px-3 py-2">
                  <div className="flex-1">
                    <p className="text-sm text-text-primary">{w.type}</p>
                    {w.galpin_adaptation && (
                      <p className={`text-xs ${ADAPTATION_COLORS[w.galpin_adaptation as GalpinAdaptation] || 'text-text-muted'}`}>
                        {w.galpin_adaptation}
                      </p>
                    )}
                  </div>
                  <div className="text-right text-xs text-text-muted">
                    {w.duration_min && <span>{w.duration_min}m</span>}
                    {w.intensity && <span className="ml-2">RPE {w.intensity}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-muted text-xs">No workouts logged today.</p>
          )}
        </div>
      </div>
    </SectionWrapper>
  )
}
