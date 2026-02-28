import { useState, useEffect, KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock, Sun, Coffee, Zap, Snowflake, Brain,
  Dumbbell, Flame, Eye, ListChecks, ChevronRight, Check
} from 'lucide-react'
import { useDailyStore } from '../../stores/dailyStore'
import { MorningLog } from '../../types'
import { today } from '../../utils/date'
import { getDailyRubinPrompt } from '../../utils/prompts'

type StepData = Partial<MorningLog>

interface Step {
  id: keyof MorningLog | 'top3'
  icon: React.ReactNode
  title: string
  subtitle: string
  render: (data: StepData, set: (v: StepData) => void) => React.ReactNode
}

const STEPS: Step[] = [
  {
    id: 'wake_time',
    icon: <Clock className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Wake Time',
    subtitle: 'What time did you wake up?',
    render: (data, set) => (
      <input
        type="time"
        className="input-field text-lg text-center"
        value={(data.wake_time as string) || ''}
        onChange={e => set({ wake_time: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    id: 'sunlight_minutes',
    icon: <Sun className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Sunlight Exposure',
    subtitle: 'Huberman protocol: get outside within 30–60 min of waking',
    render: (data, set) => (
      <div className="space-y-3">
        <div className="flex gap-2 justify-center">
          {[0, 5, 10, 15, 20, 30].map(m => (
            <button
              key={m}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                data.sunlight_minutes === m
                  ? 'bg-accent-gold text-surface font-medium'
                  : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
              }`}
              onClick={() => set({ sunlight_minutes: m })}
            >
              {m}m
            </button>
          ))}
        </div>
        <input
          type="range" min="0" max="60" step="5"
          className="w-full accent-amber-500"
          value={(data.sunlight_minutes as number) || 0}
          onChange={e => set({ sunlight_minutes: parseInt(e.target.value) })}
        />
        <p className="text-text-muted text-xs text-center">{data.sunlight_minutes || 0} minutes</p>
      </div>
    ),
  },
  {
    id: 'caffeine_delayed_90min',
    icon: <Coffee className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Caffeine Protocol',
    subtitle: 'Did you delay caffeine 90 minutes after waking? (Optimizes adenosine clearance)',
    render: (data, set) => (
      <div className="flex gap-4 justify-center">
        <button
          className={`px-8 py-3 rounded-xl text-sm font-medium transition-all ${
            data.caffeine_delayed_90min === 1
              ? 'bg-accent-sage text-white'
              : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
          }`}
          onClick={() => set({ caffeine_delayed_90min: 1 })}
        >
          Yes ✓
        </button>
        <button
          className={`px-8 py-3 rounded-xl text-sm font-medium transition-all ${
            data.caffeine_delayed_90min === 0
              ? 'bg-surface-4 text-text-primary'
              : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
          }`}
          onClick={() => set({ caffeine_delayed_90min: 0 })}
        >
          Not today
        </button>
      </div>
    ),
  },
  {
    id: 'exercise_done',
    icon: <Dumbbell className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Movement',
    subtitle: 'Log your exercise for today',
    render: (data, set) => (
      <div className="space-y-3">
        <div className="flex gap-3 flex-wrap justify-center">
          {['None', 'Walk', 'Run', 'Lift', 'HIIT', 'Yoga', 'Sport'].map(t => (
            <button
              key={t}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                data.exercise_type === t || (t === 'None' && !data.exercise_type)
                  ? 'bg-accent-slate text-white'
                  : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
              }`}
              onClick={() => set({ exercise_done: t !== 'None' ? 1 : 0, exercise_type: t === 'None' ? undefined : t })}
            >
              {t}
            </button>
          ))}
        </div>
        {data.exercise_type && data.exercise_type !== 'None' && (
          <div className="flex gap-2 items-center justify-center mt-2">
            <input
              type="number" placeholder="Duration (min)" min="0" max="300"
              className="input-field w-36 text-center"
              value={(data.exercise_duration as number) || ''}
              onChange={e => set({ exercise_duration: parseInt(e.target.value) })}
            />
          </div>
        )}
      </div>
    ),
  },
  {
    id: 'cold_exposure',
    icon: <Snowflake className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Cold Exposure',
    subtitle: 'Cold shower or plunge? Boosts dopamine, norepinephrine, and alertness.',
    render: (data, set) => (
      <div className="flex gap-4 justify-center">
        <button
          className={`px-8 py-3 rounded-xl text-sm font-medium transition-all ${
            data.cold_exposure === 1 ? 'bg-blue-600 text-white' : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
          }`}
          onClick={() => set({ cold_exposure: 1 })}
        >
          Yes — Cold 🧊
        </button>
        <button
          className={`px-8 py-3 rounded-xl text-sm font-medium transition-all ${
            data.cold_exposure === 0 ? 'bg-surface-4 text-text-primary' : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
          }`}
          onClick={() => set({ cold_exposure: 0 })}
        >
          Not today
        </button>
      </div>
    ),
  },
  {
    id: 'meditation_minutes',
    icon: <Brain className="w-6 h-6" strokeWidth={1.5} />,
    title: 'NSDR / Meditation',
    subtitle: 'Non-sleep deep rest, breathwork, or meditation. Even 5 minutes compounds.',
    render: (data, set) => (
      <div className="space-y-3">
        <div className="flex gap-2 justify-center flex-wrap">
          {[0, 5, 10, 13, 20, 30].map(m => (
            <button
              key={m}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                data.meditation_minutes === m
                  ? 'bg-accent-lavender text-white font-medium'
                  : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
              }`}
              onClick={() => set({ meditation_minutes: m })}
            >
              {m === 0 ? 'None' : `${m}m`}
            </button>
          ))}
        </div>
        <p className="text-center text-text-muted text-xs">{data.meditation_minutes || 0} minutes</p>
      </div>
    ),
  },
  {
    id: 'identity_affirmation',
    icon: <Flame className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Identity Affirmation',
    subtitle: '"I am the type of person who..." — Atomic Habits: cast your vote for the person you want to become.',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[100px]"
        placeholder="I am the type of person who..."
        value={(data.identity_affirmation as string) || ''}
        onChange={e => set({ identity_affirmation: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    id: 'intention',
    icon: <Zap className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Daily Mission',
    subtitle: 'Jocko Willink: what is your single most important task today? Extreme Ownership starts here.',
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[100px]"
        placeholder="Today I will..."
        value={(data.intention as string) || ''}
        onChange={e => set({ intention: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    id: 'creative_observation',
    icon: <Eye className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Creative Aperture',
    subtitle: `Rick Rubin: "${getDailyRubinPrompt(today())}"`,
    render: (data, set) => (
      <textarea
        className="textarea-field min-h-[100px]"
        placeholder="I will pay attention to..."
        value={(data.creative_observation as string) || ''}
        onChange={e => set({ creative_observation: e.target.value })}
        autoFocus
      />
    ),
  },
  {
    id: 'top3',
    icon: <ListChecks className="w-6 h-6" strokeWidth={1.5} />,
    title: 'Top 3 Priorities',
    subtitle: 'Three things. If only three things happened today, what would make it a success?',
    render: (data, set) => {
      const items: string[] = data.top3 ? JSON.parse(data.top3 as string) : ['', '', '']
      return (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex gap-3 items-center">
              <span className="text-accent-gold font-medium text-sm w-4">{i + 1}.</span>
              <input
                className="input-field"
                placeholder={`Priority ${i + 1}`}
                value={item}
                onChange={e => {
                  const next = [...items]
                  next[i] = e.target.value
                  set({ top3: JSON.stringify(next) })
                }}
                autoFocus={i === 0}
              />
            </div>
          ))}
        </div>
      )
    },
  },
]

export function MorningFlow() {
  const navigate = useNavigate()
  const { morningLog, saveMorning } = useDailyStore()
  const [step, setStep] = useState(0)
  const [data, setData] = useState<StepData>({})
  const [saving, setSaving] = useState(false)
  const [complete, setComplete] = useState(false)

  useEffect(() => {
    if (morningLog) {
      setData(morningLog as StepData)
      if (morningLog.top3) setComplete(false)
    }
  }, [morningLog])

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  const updateData = (partial: StepData) => setData(prev => ({ ...prev, ...partial }))

  const handleNext = async () => {
    if (isLast) {
      setSaving(true)
      await saveMorning(data)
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
          <div className="w-16 h-16 rounded-full bg-accent-gold/10 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-accent-gold" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary">Morning Complete</h2>
          <p className="text-text-secondary text-sm">
            You've set the foundation. Now execute with intention.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button className="btn-ghost" onClick={() => setComplete(false)}>Edit</button>
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full" onKeyDown={handleKeyDown}>
      {/* Header */}
      <div className="px-8 pt-8 pb-4 shrink-0 border-b border-surface-2">
        <div className="flex items-center justify-between mb-4">
          <p className="section-title">Morning Ritual</p>
          <p className="text-text-muted text-xs">{step + 1} / {STEPS.length}</p>
        </div>
        {/* Step dots */}
        <div className="flex gap-1">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`step-indicator ${i === step ? 'w-4 bg-accent-gold' : i < step ? 'bg-accent-gold/40' : 'bg-surface-3'}`}
            />
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 max-w-lg mx-auto w-full animate-fade-up">
        <div className="text-accent-gold mb-6">{current.icon}</div>
        <h2 className="text-xl font-semibold text-text-primary mb-2 text-center">{current.title}</h2>
        <p className="text-text-secondary text-sm text-center mb-8 leading-relaxed">{current.subtitle}</p>
        <div className="w-full">{current.render(data, updateData)}</div>
      </div>

      {/* Navigation */}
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
