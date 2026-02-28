import { useState, useEffect } from 'react'
import { Palette, Plus, Lightbulb, FolderOpen, RefreshCw } from 'lucide-react'
import { CreativeEntry, CreativeProject, QuickIdea } from '../../types'
import { today } from '../../utils/date'
import { getDailyRubinPrompt, RUBIN_PROMPTS } from '../../utils/prompts'
import { SectionWrapper } from '../layout/SectionWrapper'

export function CreativeSpace() {
  const [entries, setEntries] = useState<CreativeEntry[]>([])
  const [projects, setProjects] = useState<CreativeProject[]>([])
  const [ideas, setIdeas] = useState<QuickIdea[]>([])
  const [prompt, setPrompt] = useState(getDailyRubinPrompt(today()))
  const [promptIdx, setPromptIdx] = useState(0)
  const [content, setContent] = useState('')
  const [observations, setObservations] = useState('')
  const [medium, setMedium] = useState('')
  const [saving, setSaving] = useState(false)
  const [ideaInput, setIdeaInput] = useState('')
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [projectForm, setProjectForm] = useState({ title: '', description: '' })
  const [tab, setTab] = useState<'write' | 'ideas' | 'projects'>('write')

  useEffect(() => {
    window.api.creative.getForDate(today()).then(setEntries)
    window.api.creative.getProjects().then(setProjects)
    window.api.creative.getIdeas(30).then(setIdeas)
  }, [])

  const rotatePrompt = () => {
    const next = (promptIdx + 1) % RUBIN_PROMPTS.length
    setPromptIdx(next)
    setPrompt(RUBIN_PROMPTS[next])
  }

  const handleSave = async () => {
    if (!content.trim() && !observations.trim()) return
    setSaving(true)
    const entry = await window.api.creative.saveEntry({
      date: today(),
      prompt,
      content: content || undefined,
      medium: medium || undefined,
      observations: observations || undefined,
    })
    setEntries(prev => [entry, ...prev])
    setContent('')
    setObservations('')
    setMedium('')
    setSaving(false)
  }

  const handleAddIdea = async () => {
    if (!ideaInput.trim()) return
    const idea = await window.api.creative.addIdea(ideaInput.trim())
    setIdeas(prev => [idea, ...prev])
    setIdeaInput('')
  }

  const handleCreateProject = async () => {
    if (!projectForm.title.trim()) return
    const p = await window.api.creative.createProject(projectForm.title, projectForm.description)
    setProjects(prev => [p, ...prev])
    setShowProjectForm(false)
    setProjectForm({ title: '', description: '' })
  }

  return (
    <SectionWrapper title="Creative Space" subtitle="Rick Rubin — The Creative Act">
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-2 p-1 rounded-xl w-fit">
        {(['write', 'ideas', 'projects'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
              tab === t ? 'bg-surface-4 text-text-primary' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'write' && (
        <div className="space-y-4">
          {/* Prompt */}
          <div className="bg-surface-1 rounded-xl p-4 border border-surface-2">
            <div className="flex items-start justify-between gap-3">
              <p className="text-text-primary text-sm italic leading-relaxed flex-1">"{prompt}"</p>
              <button onClick={rotatePrompt} className="text-text-muted hover:text-accent-gold transition-colors shrink-0 mt-0.5">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Editor */}
          <div className="space-y-3">
            <textarea
              className="textarea-field min-h-[200px] font-serif text-base leading-loose"
              placeholder="Write freely. No judgment. Just notice and capture..."
              value={content}
              onChange={e => setContent(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-text-muted block mb-1">Medium</label>
                <input
                  className="input-field"
                  placeholder="e.g. writing, music, photography..."
                  value={medium}
                  onChange={e => setMedium(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-text-muted block mb-1">Observations</label>
                <input
                  className="input-field"
                  placeholder="What did you notice?"
                  value={observations}
                  onChange={e => setObservations(e.target.value)}
                />
              </div>
            </div>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Entry'}
            </button>
          </div>

          {/* Recent entries */}
          {entries.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="section-title">Today's Entries</p>
              {entries.map(e => (
                <div key={e.id} className="card">
                  {e.prompt && <p className="text-xs text-text-muted italic mb-2">"{e.prompt}"</p>}
                  {e.content && <p className="text-sm text-text-primary leading-relaxed">{e.content}</p>}
                  {e.observations && <p className="text-xs text-text-secondary mt-2">→ {e.observations}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'ideas' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              className="input-field flex-1"
              placeholder="Capture an idea..."
              value={ideaInput}
              onChange={e => setIdeaInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddIdea()}
              autoFocus
            />
            <button className="btn-primary px-3" onClick={handleAddIdea}>
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            {ideas.map(idea => (
              <div key={idea.id} className="flex items-start gap-3 bg-surface-2 rounded-lg px-3 py-2">
                <Lightbulb className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" strokeWidth={1.5} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary">{idea.content}</p>
                  {idea.project_title && (
                    <p className="text-xs text-text-muted mt-0.5">{idea.project_title}</p>
                  )}
                </div>
                <p className="text-[10px] text-text-muted shrink-0">{idea.created_at.split('T')[0]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              className="btn-ghost flex items-center gap-1.5 text-xs"
              onClick={() => setShowProjectForm(t => !t)}
            >
              <Plus className="w-3.5 h-3.5" /> New Project
            </button>
          </div>

          {showProjectForm && (
            <div className="card space-y-3 animate-fade-up">
              <input
                className="input-field"
                placeholder="Project title"
                value={projectForm.title}
                onChange={e => setProjectForm(f => ({ ...f, title: e.target.value }))}
                autoFocus
              />
              <textarea
                className="textarea-field min-h-[80px]"
                placeholder="Description..."
                value={projectForm.description}
                onChange={e => setProjectForm(f => ({ ...f, description: e.target.value }))}
              />
              <div className="flex gap-2 justify-end">
                <button className="btn-ghost text-xs" onClick={() => setShowProjectForm(false)}>Cancel</button>
                <button className="btn-primary text-xs" onClick={handleCreateProject}>Create</button>
              </div>
            </div>
          )}

          {projects.length === 0 && !showProjectForm && (
            <div className="text-center py-12">
              <FolderOpen className="w-8 h-8 text-text-muted mx-auto mb-3" strokeWidth={1} />
              <p className="text-text-secondary text-sm">No projects yet.</p>
            </div>
          )}

          <div className="space-y-2">
            {projects.map(p => (
              <div key={p.id} className="card">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{p.title}</p>
                    {p.description && <p className="text-xs text-text-muted mt-0.5">{p.description}</p>}
                  </div>
                  <span className="text-[10px] text-text-muted shrink-0">{p.idea_count} ideas</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionWrapper>
  )
}
