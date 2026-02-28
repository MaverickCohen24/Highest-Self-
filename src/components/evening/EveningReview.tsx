import { useState, useEffect, KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trophy, Shield, Heart, Eye, Sparkles, Target, Moon, ChevronRight, Check } from 'lucide-react'
import { useDailyStore } from '../../stores/dailyStore'
import { EveningLog } from '../../types'

type StepData = Partial<EveningLog>

interface Step {
  icon: React.ReactNode
  title: string
  subtitle: string
  render: (data: StepData, set: (v: StepData) => void) => React.ReactNode
}

const STEPS: Step[] = [
  {
    icon: <Trophy className="w-6 h-6" strokeWidth={1.5} />,
    title: '3 Wins',
    subtitle: 'Minimum three. What went right today? What did you do well? Acknowledge it fully.',
    render: (data, set) => {
      const items: string[] = data.wins ? JSON.parse(data.wins as string) : ['', '', '']
      return (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex gap-3 items-start">
              <span className="text-accent-gold mt-2.5 text-sm shrink-0">W{i + 1}</span>
              <textarea
                className="textarea-field min-h-[60px]"
                placeholder={`Win ${i + 1}`}
                value={item}
                onChange={e => {
                  const next = [...items]
                  next[i] = e.target.value
                  set({ wins: JSON.stringify(next) })
                }}
                autoFocus={i === 0}
              />
            </div>
          ))}
        </div>
      )
    },
  },
  {
    icon: <Shield className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Extreme Ownership',
    subtitle: 'Jocko Willink: Where did you fall short today? What did you own? No excuses — just truth.',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[140px]"
        placeholder="I own that I..."
        value={(data.owned_failure as string) || ''}
        onChange={e => set({ owned_failure: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    icon: <Heart className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Emotional Audit',
    subtitle: 'Laws of Human Nature: What emotion drove most of your decisions today? What was really underneath it?',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[140px]"
        placeholder="Today I was mostly driven by..."
        value={(data.emotional_pattern as string) || ''}
        onChange={e => set({ emotional_pattern: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    icon: <Eye className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Shadow Moment',
    subtitle: 'Greene: What did you deflect, avoid, or project onto someone else today? What is it protecting?',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[140px]"
        placeholder="I avoided or deflected..."
        value={(data.shadow_insight as string) || ''}
        onChange={e => set({ shadow_insight: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    icon: <Sparkles className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Creative Capture',
    subtitle: 'Rubin: What did you observe, notice, or create today? Any fragment worth keeping.',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[140px]"
        placeholder="I noticed, created, or captured..."
        value={(data.creative_capture as string) || ''}
        onChange={e => set({ creative_capture: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    icon: <Target className="w-6 h-6" strokeWidth={1.5} />,
    title: "Tomorrow's Focus",
    subtitle: 'One thing. Not a list — a single point of concentration. What demands your best tomorrow?',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[120px]"
        placeholder="Tomorrow I will focus on..."
        value={(data.tomorrow_focus as string) || ''}
        onChange={e => set({ tomorrow_focus: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    icon: <Moon className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Sleep Protocol',
    subtitle: 'Huberman: Target bedtime locks your circadian rhythm. What time will you be in bed, screens off?',
    render: (data, set) => (
      <div className="space-y-4">
        <div>
          <label className="text-xs text-text-muted block mb-2">Target bedtime</label>
          <input
            type="time"
            className="input-field text-lg text-center"
            value={(data.sleep_target_time as string) || '22:00'}
            onChange={e => set({ sleep_target_time: e.target.value })}
            autoFocus
          />
        </div>
        <textarea
          className="textarea-field min-h-[80px]"
          placeholder="Lessons from today (optional)..."
          value={(data.lessons as string) || ''}
          onChange={e => set({ lessons: e.target.value })}
        />
      </div>
    ),
  },
]

export function EveningReview() {
  const navigate = useNavigate()
  const { eveningLog, saveEvening } = useDailyStore()
  const [step, setStep] = useState(0)
  const [data, setData] = useState<StepData>({})
  const [saving, setSaving] = useState(false)
  const [complete, setComplete] = useState(false)

  useEffect(() => {
    if (eveningLog) setData(eveningLog as StepData)
  }, [eveningLog])

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  const updateData = (partial: StepData) => setData(prev => ({ ...prev, ...partial }))

  const handleNext = async () => {
    if (isLast) {
      setSaving(true)
      await saveEvening(data)
      setSaving(false)
      setComplete(true)
    } else {
      setStep(s => s + 1)
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleNext()
  }

  if (complete) {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <div className="text-center space-y-4 max-w-sm animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-accent-lavender/10 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-accent-lavender" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary">Evening Complete</h2>
          <p className="text-text-secondary text-sm">
            You've closed the loop. Rest fully — tomorrow starts with what you've just built.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button className="btn-ghost" onClick={() => setComplete(false)}>Edit</button>
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>Dashboard</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full" onKeyDown={handleKeyDown}>
      <div className="px-8 pt-8 pb-4 shrink-0 border-b border-surface-2">
        <div className="flex items-center justify-between mb-4">
          <p className="section-title">Evening Review</p>
          <p className="text-text-muted text-xs">{step + 1} / {STEPS.length}</p>
        </div>
        <div className="flex gap-1">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`step-indicator ${i === step ? 'w-4 bg-accent-lavender' : i < step ? 'bg-accent-lavender/40' : 'bg-surface-3'}`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8 py-10 max-w-lg mx-auto w-full animate-fade-up">
        <div className="text-accent-lavender mb-6">{current.icon}</div>
        <h2 className="text-xl font-semibold text-text-primary mb-2 text-center">{current.title}</h2>
        <p className="text-text-secondary text-sm text-center mb-8 leading-relaxed">{current.subtitle}</p>
        <div className="w-full">{current.render(data, updateData)}</div>
      </div>

      <div className="shrink-0 px-8 py-6 border-t border-surface-2 flex items-center justify-between">
        <button
          className="btn-ghost"
          onClick={() => step > 0 ? setStep(s => s - 1) : navigate('/dashboard')}
        >
          {step === 0 ? 'Cancel' : '← Back'}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-text-muted text-xs">⌘↵ to advance</span>
          <button className="btn-primary flex items-center gap-1.5" onClick={handleNext} disabled={saving}>
            {isLast ? (saving ? 'Saving…' : 'Complete ✓') : (<>Next <ChevronRight className="w-4 h-4" /></>)}
          </button>
        </div>
      </div>
    </div>
  )
}
