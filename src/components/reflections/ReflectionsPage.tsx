import { useState, useEffect } from 'react'
import { BookOpen, Search, Tag, ChevronDown, ChevronUp } from 'lucide-react'
import { Reflection } from '../../types'
import { today } from '../../utils/date'
import {
  getDailyReflectionPrompt,
  LAWS_OF_NATURE_PROMPTS,
  LAWS_OF_POWER_PROMPTS,
  MASTERY_REFLECTIONS
} from '../../utils/prompts'
import { SectionWrapper } from '../layout/SectionWrapper'

const ALL_PROMPTS = [
  ...LAWS_OF_NATURE_PROMPTS.map(p => ({ text: p.text, tag: p.tag, law: undefined })),
  ...LAWS_OF_POWER_PROMPTS.map(p => ({ text: p.text, tag: 'power', law: p.law })),
  ...MASTERY_REFLECTIONS.map(p => ({ text: p, tag: 'mastery', law: undefined })),
]

export function ReflectionsPage() {
  const [reflections, setReflections] = useState<Reflection[]>([])
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<Reflection[] | null>(null)
  const [content, setContent] = useState('')
  const [patternTag, setPatternTag] = useState('')
  const [lawRef, setLawRef] = useState('')
  const [saving, setSaving] = useState(false)
  const [tags, setTags] = useState<string[]>([])
  const [tab, setTab] = useState<'today' | 'browse' | 'identity'>('today')
  const [identity, setIdentity] = useState<Array<{ id: number; content: string }>>([])
  const [newIdentity, setNewIdentity] = useState('')
  const [selectedPrompt, setSelectedPrompt] = useState(getDailyReflectionPrompt(today()))

  useEffect(() => {
    window.api.reflections.getForDate(today()).then(setReflections)
    window.api.reflections.getTags().then(t => setTags(t.map((x: any) => x.pattern_tag)))
    window.api.reflections.getIdentity().then(setIdentity)
  }, [])

  const handleSave = async () => {
    if (!content.trim()) return
    setSaving(true)
    const r = await window.api.reflections.save({
      date: today(),
      prompt_type: selectedPrompt.type || 'general',
      content,
      law_reference: lawRef || undefined,
      pattern_tag: patternTag || selectedPrompt.tag,
    })
    setReflections(prev => [r, ...prev])
    setContent('')
    setLawRef('')
    setPatternTag('')
    setSaving(false)
  }

  const handleSearch = async () => {
    if (!search.trim()) { setSearchResults(null); return }
    const results = await window.api.reflections.search(search)
    setSearchResults(results)
  }

  const handleAddIdentity = async () => {
    if (!newIdentity.trim()) return
    const stmt = await window.api.reflections.addIdentity(newIdentity.trim())
    setIdentity(prev => [stmt, ...prev])
    setNewIdentity('')
  }

  return (
    <SectionWrapper title="Reflections" subtitle="Laws of Human Nature · Laws of Power · Mastery">
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-2 p-1 rounded-xl w-fit">
        {(['today', 'browse', 'identity'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
              tab === t ? 'bg-surface-4 text-text-primary' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {t === 'today' ? "Today's Prompt" : t === 'browse' ? 'Browse' : 'Identity'}
          </button>
        ))}
      </div>

      {tab === 'today' && (
        <div className="space-y-4">
          {/* Prompt selection */}
          <div className="bg-surface-1 border border-surface-2 rounded-xl p-4">
            <p className="text-text-secondary text-sm leading-relaxed italic">
              "{selectedPrompt.text}"
            </p>
            {selectedPrompt.tag && (
              <span className="inline-block mt-2 text-[10px] text-text-muted bg-surface-3 px-2 py-0.5 rounded-full">
                {selectedPrompt.tag}
              </span>
            )}
          </div>

          {/* Prompt browser */}
          <details className="group">
            <summary className="cursor-pointer text-xs text-text-muted hover:text-text-secondary list-none flex items-center gap-1">
              <span className="group-open:hidden">▶</span>
              <span className="hidden group-open:inline">▼</span>
              Browse all prompts
            </summary>
            <div className="mt-2 grid grid-cols-1 gap-1 max-h-48 overflow-y-auto">
              {ALL_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  className="text-left text-xs text-text-secondary hover:text-text-primary bg-surface-2 hover:bg-surface-3 rounded-lg px-3 py-2 transition-colors"
                  onClick={() => setSelectedPrompt({ text: p.text, tag: p.tag, type: p.tag })}
                >
                  {p.text}
                </button>
              ))}
            </div>
          </details>

          {/* Editor */}
          <textarea
            className="textarea-field min-h-[180px] font-serif text-sm leading-loose"
            placeholder="Write honestly. The Rational Observer sees clearly..."
            value={content}
            onChange={e => setContent(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-muted block mb-1">Pattern tag</label>
              <input
                className="input-field"
                placeholder="e.g. shadow, envy, ownership"
                value={patternTag}
                onChange={e => setPatternTag(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1">Law reference</label>
              <input
                className="input-field"
                placeholder="e.g. Law 4: Say Less"
                value={lawRef}
                onChange={e => setLawRef(e.target.value)}
              />
            </div>
          </div>

          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Reflection'}
          </button>

          {reflections.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="section-title">Today's Reflections</p>
              {reflections.map(r => (
                <div key={r.id} className="card">
                  {r.prompt_type && <p className="text-xs text-text-muted mb-1">{r.prompt_type}</p>}
                  <p className="text-sm text-text-primary leading-relaxed">{r.content}</p>
                  <div className="flex gap-2 mt-2">
                    {r.pattern_tag && (
                      <span className="text-[10px] bg-surface-3 text-text-muted px-2 py-0.5 rounded-full">
                        {r.pattern_tag}
                      </span>
                    )}
                    {r.law_reference && (
                      <span className="text-[10px] bg-accent-gold/10 text-accent-gold px-2 py-0.5 rounded-full">
                        {r.law_reference}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'browse' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              className="input-field flex-1"
              placeholder="Search reflections..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn-primary px-3" onClick={handleSearch}>
              <Search className="w-4 h-4" />
            </button>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map(t => (
                <button
                  key={t}
                  className="text-[10px] bg-surface-3 text-text-secondary px-2 py-1 rounded-full hover:bg-surface-4 transition-colors flex items-center gap-1"
                  onClick={() => { setSearch(t); handleSearch() }}
                >
                  <Tag className="w-3 h-3" />
                  {t}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {(searchResults || reflections).map(r => (
              <div key={r.id} className="card">
                <p className="text-[10px] text-text-muted mb-1">{r.date} · {r.prompt_type}</p>
                <p className="text-sm text-text-primary leading-relaxed">{r.content}</p>
                <div className="flex gap-2 mt-2">
                  {r.pattern_tag && (
                    <span className="text-[10px] bg-surface-3 text-text-muted px-2 py-0.5 rounded-full">{r.pattern_tag}</span>
                  )}
                  {r.law_reference && (
                    <span className="text-[10px] bg-accent-gold/10 text-accent-gold px-2 py-0.5 rounded-full">{r.law_reference}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'identity' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              className="input-field flex-1"
              placeholder="I am the type of person who..."
              value={newIdentity}
              onChange={e => setNewIdentity(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddIdentity()}
            />
            <button className="btn-primary px-3" onClick={handleAddIdentity}>Add</button>
          </div>

          <div className="space-y-2">
            {identity.map(stmt => (
              <div key={stmt.id} className="card">
                <p className="text-sm text-text-primary italic">{stmt.content}</p>
              </div>
            ))}
          </div>

          {identity.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-8 h-8 text-text-muted mx-auto mb-3" strokeWidth={1} />
              <p className="text-text-secondary text-sm">No identity statements yet.</p>
              <p className="text-text-muted text-xs mt-1">"Every action is a vote for the type of person you want to become."</p>
            </div>
          )}
        </div>
      )}
    </SectionWrapper>
  )
}
