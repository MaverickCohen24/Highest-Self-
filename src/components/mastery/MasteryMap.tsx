import { useState } from 'react'
import { Map, Plus, Clock, ChevronDown, ChevronUp, Edit2, Check } from 'lucide-react'
import { useMasteryStore } from '../../stores/masteryStore'
import { Skill, MasteryPhase } from '../../types'
import { SectionWrapper } from '../layout/SectionWrapper'
import { today } from '../../utils/date'

const PHASES: MasteryPhase[] = ['Apprentice', 'Active Mastery', 'True Mastery']
const PHASE_COLORS: Record<MasteryPhase, string> = {
  'Apprentice': 'text-text-muted border-surface-3',
  'Active Mastery': 'text-accent-gold border-accent-gold/30',
  'True Mastery': 'text-accent-ember border-accent-ember/40',
}

function SkillCard({ skill }: { skill: Skill }) {
  const { logSession, loadSessions, sessions } = useMasteryStore()
  const [expanded, setExpanded] = useState(false)
  const [showSessionForm, setShowSessionForm] = useState(false)
  const [form, setForm] = useState({ minutes: '', breakthrough: '', obstacle: '', mentor_notes: '' })
  const [saving, setSaving] = useState(false)

  const hours = ((skill.total_minutes || 0) / 60).toFixed(1)

  const handleToggle = async () => {
    const next = !expanded
    setExpanded(next)
    if (next && !sessions[skill.id]) await loadSessions(skill.id)
  }

  const handleLogSession = async () => {
    if (!form.minutes) return
    setSaving(true)
    await logSession({
      skill_id: skill.id,
      date: today(),
      minutes: parseInt(form.minutes),
      breakthrough: form.breakthrough || undefined,
      obstacle: form.obstacle || undefined,
      mentor_notes: form.mentor_notes || undefined,
    })
    setSaving(false)
    setShowSessionForm(false)
    setForm({ minutes: '', breakthrough: '', obstacle: '', mentor_notes: '' })
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-medium text-text-primary">{skill.name}</h3>
            <span className={`text-[10px] border rounded-full px-2 py-0.5 ${PHASE_COLORS[skill.phase as MasteryPhase]}`}>
              {skill.phase}
            </span>
          </div>
          {skill.life_task_connection && (
            <p className="text-xs text-text-muted italic">{skill.life_task_connection}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-sm font-medium text-accent-gold">{hours}h</div>
            <div className="text-[10px] text-text-muted">{skill.session_count} sessions</div>
          </div>
          <button onClick={handleToggle} className="text-text-muted hover:text-text-secondary transition-colors">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-surface-3 space-y-4 animate-fade-up">
          <button
            className="btn-ghost text-xs flex items-center gap-1.5 w-full justify-center border border-surface-3"
            onClick={() => setShowSessionForm(t => !t)}
          >
            <Clock className="w-3.5 h-3.5" /> Log Session
          </button>

          {showSessionForm && (
            <div className="space-y-2 animate-fade-up">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-text-muted block mb-1">Minutes *</label>
                  <input
                    type="number" className="input-field"
                    placeholder="45"
                    value={form.minutes}
                    onChange={e => setForm(f => ({ ...f, minutes: e.target.value }))}
                    autoFocus
                  />
                </div>
              </div>
              <textarea
                className="textarea-field min-h-[60px]"
                placeholder="Breakthrough..."
                value={form.breakthrough}
                onChange={e => setForm(f => ({ ...f, breakthrough: e.target.value }))}
              />
              <textarea
                className="textarea-field min-h-[60px]"
                placeholder="Obstacle / resistance..."
                value={form.obstacle}
                onChange={e => setForm(f => ({ ...f, obstacle: e.target.value }))}
              />
              <div className="flex gap-2 justify-end">
                <button className="btn-ghost text-xs" onClick={() => setShowSessionForm(false)}>Cancel</button>
                <button className="btn-primary text-xs" onClick={handleLogSession} disabled={saving}>
                  {saving ? 'Saving…' : 'Log'}
                </button>
              </div>
            </div>
          )}

          {sessions[skill.id]?.slice(0, 5).map(s => (
            <div key={s.id} className="bg-surface-3 rounded-lg p-3 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-text-secondary">{s.date}</span>
                <span className="text-accent-gold">{s.minutes}m</span>
              </div>
              {s.breakthrough && <p className="text-xs text-accent-sage">→ {s.breakthrough}</p>}
              {s.obstacle && <p className="text-xs text-accent-ember">⚡ {s.obstacle}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function MasteryMap() {
  const { lifeTask, skills, setLifeTask, createSkill } = useMasteryStore()
  const [editingTask, setEditingTask] = useState(false)
  const [taskDraft, setTaskDraft] = useState(lifeTask?.statement || '')
  const [showSkillForm, setShowSkillForm] = useState(false)
  const [skillForm, setSkillForm] = useState({ name: '', life_task_connection: '', phase: 'Apprentice' as MasteryPhase })

  const handleSaveTask = async () => {
    if (!taskDraft.trim()) return
    await setLifeTask(taskDraft)
    setEditingTask(false)
  }

  const handleCreateSkill = async () => {
    if (!skillForm.name.trim()) return
    await createSkill(skillForm)
    setShowSkillForm(false)
    setSkillForm({ name: '', life_task_connection: '', phase: 'Apprentice' })
  }

  return (
    <SectionWrapper
      title="Mastery Map"
      subtitle="Robert Greene — The path to your Life's Task"
      action={
        <button className="btn-primary flex items-center gap-1.5" onClick={() => setShowSkillForm(true)}>
          <Plus className="w-4 h-4" /> Add Skill
        </button>
      }
    >
      {/* Life's Task */}
      <div className="card mb-6 border-accent-gold/20">
        <div className="flex items-start justify-between gap-3 mb-2">
          <p className="section-title">Life's Task</p>
          <button onClick={() => { setTaskDraft(lifeTask?.statement || ''); setEditingTask(true) }}
            className="btn-ghost p-1">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </div>
        {editingTask ? (
          <div className="space-y-2">
            <textarea
              className="textarea-field min-h-[80px]"
              value={taskDraft}
              onChange={e => setTaskDraft(e.target.value)}
              autoFocus
              placeholder="What is your life's task? What unique gift do you have to offer the world?"
            />
            <div className="flex gap-2 justify-end">
              <button className="btn-ghost text-xs" onClick={() => setEditingTask(false)}>Cancel</button>
              <button className="btn-primary text-xs" onClick={handleSaveTask}>Save</button>
            </div>
          </div>
        ) : (
          <p className="text-text-primary text-sm leading-relaxed italic">
            {lifeTask?.statement || (
              <span className="text-text-muted">
                "Your Life's Task is to bring this uniqueness to the surface of your work." — Set yours.
              </span>
            )}
          </p>
        )}
      </div>

      {/* New Skill Form */}
      {showSkillForm && (
        <div className="card mb-4 space-y-3 animate-fade-up">
          <h3 className="text-sm font-medium text-text-primary">New Skill</h3>
          <input
            className="input-field"
            placeholder="Skill name"
            value={skillForm.name}
            onChange={e => setSkillForm(f => ({ ...f, name: e.target.value }))}
            autoFocus
          />
          <input
            className="input-field"
            placeholder="Connection to Life's Task..."
            value={skillForm.life_task_connection}
            onChange={e => setSkillForm(f => ({ ...f, life_task_connection: e.target.value }))}
          />
          <div>
            <label className="text-xs text-text-muted block mb-1">Phase</label>
            <div className="flex gap-2">
              {PHASES.map(p => (
                <button
                  key={p}
                  onClick={() => setSkillForm(f => ({ ...f, phase: p }))}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                    skillForm.phase === p ? 'bg-accent-gold text-surface' : 'bg-surface-3 text-text-secondary'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button className="btn-ghost text-xs" onClick={() => setShowSkillForm(false)}>Cancel</button>
            <button className="btn-primary text-xs" onClick={handleCreateSkill}>Add</button>
          </div>
        </div>
      )}

      {/* Skills */}
      {skills.length === 0 ? (
        <div className="text-center py-12">
          <Map className="w-8 h-8 text-text-muted mx-auto mb-3" strokeWidth={1} />
          <p className="text-text-secondary text-sm">No skills tracked yet.</p>
          <p className="text-text-muted text-xs mt-1">Add the core skills you're developing toward mastery.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {PHASES.map(phase => {
            const phaseSkills = skills.filter(s => s.phase === phase)
            if (!phaseSkills.length) return null
            return (
              <div key={phase}>
                <p className="section-title mb-2">{phase}</p>
                <div className="space-y-2">
                  {phaseSkills.map(s => <SkillCard key={s.id} skill={s} />)}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </SectionWrapper>
  )
}
