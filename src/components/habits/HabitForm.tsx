import { useState } from 'react'
import { Habit } from '../../types'

interface Props {
  initial?: Partial<Habit>
  onSave: (data: Partial<Habit>) => Promise<void>
  onCancel: () => void
}

export function HabitForm({ initial = {}, onSave, onCancel }: Props) {
  const [form, setForm] = useState({
    name: initial.name || '',
    identity_statement: initial.identity_statement || '',
    cue: initial.cue || '',
    craving: initial.craving || '',
    response: initial.response || '',
    reward: initial.reward || '',
    two_minute_version: initial.two_minute_version || '',
    frequency: initial.frequency || 'daily',
  })
  const [saving, setSaving] = useState(false)

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <div className="card mb-6 space-y-4 animate-fade-up">
      <h3 className="text-sm font-medium text-text-primary">New Habit</h3>

      <div>
        <label className="text-xs text-text-muted block mb-1">Habit name *</label>
        <input
          className="input-field"
          placeholder="e.g. Morning workout"
          value={form.name}
          onChange={e => set('name', e.target.value)}
          autoFocus
        />
      </div>

      <div>
        <label className="text-xs text-text-muted block mb-1">
          Identity statement — "I am the type of person who..."
        </label>
        <input
          className="input-field"
          placeholder="...never misses a Monday"
          value={form.identity_statement}
          onChange={e => set('identity_statement', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-text-muted block mb-1">Cue (1st law)</label>
          <input
            className="input-field"
            placeholder="When / If..."
            value={form.cue}
            onChange={e => set('cue', e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs text-text-muted block mb-1">Reward (4th law)</label>
          <input
            className="input-field"
            placeholder="Followed by..."
            value={form.reward}
            onChange={e => set('reward', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-text-muted block mb-1">2-minute version (for low-energy days)</label>
        <input
          className="input-field"
          placeholder="The smallest possible version..."
          value={form.two_minute_version}
          onChange={e => set('two_minute_version', e.target.value)}
        />
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <button className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" onClick={handleSave} disabled={saving || !form.name.trim()}>
          {saving ? 'Saving…' : 'Add Habit'}
        </button>
      </div>
    </div>
  )
}
