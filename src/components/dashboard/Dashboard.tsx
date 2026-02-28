import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sun, Moon, CheckSquare, Activity, ChevronRight, Flame, Quote } from 'lucide-react'
import { useDailyStore } from '../../stores/dailyStore'
import { useHabitStore } from '../../stores/habitStore'
import { useMasteryStore } from '../../stores/masteryStore'
import { today, getWeekStart, getWeekEnd, formatDate } from '../../utils/date'
import { IdentityStatement } from '../../types'

interface CompletionRingProps {
  pct: number
  color: string
  icon: React.ReactNode
  label: string
  done: boolean
  onClick?: () => void
}

function CompletionRing({ pct, color, icon, label, done, onClick }: CompletionRingProps) {
  const r = 26
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 group cursor-pointer"
    >
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} className="ring-base" stroke="#252525" strokeWidth="4" />
          <circle
            cx="32" cy="32" r={r}
            className="ring-base transition-all duration-700"
            stroke={color}
            strokeWidth="4"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-text-secondary group-hover:text-text-primary transition-colors">
          {icon}
        </div>
      </div>
      <div className="text-center">
        <div className={`text-xs font-medium ${done ? 'text-text-primary' : 'text-text-muted'}`}>{label}</div>
        <div className="text-[10px] text-text-muted">{Math.round(pct)}%</div>
      </div>
    </button>
  )
}

export function Dashboard() {
  const navigate = useNavigate()
  const { entry } = useDailyStore()
  const { completions, habits } = useHabitStore()
  const { skills } = useMasteryStore()
  const [identity, setIdentity] = useState<IdentityStatement | null>(null)
  const [masteryHours, setMasteryHours] = useState(0)

  useEffect(() => {
    window.api.reflections.getIdentity().then(stmts => {
      if (stmts.length > 0) {
        const idx = new Date().getDate() % stmts.length
        setIdentity(stmts[idx])
      }
    })
    const ws = getWeekStart()
    const we = getWeekEnd(ws)
    window.api.mastery.weeklyHours(ws, we).then(setMasteryHours)
  }, [])

  const morningPct = entry?.morning_completed ? 100 : 0
  const eveningPct = entry?.evening_completed ? 100 : 0
  const habitsTotal = habits.length
  const habitsDone = completions.filter(c => c.completed).length
  const habitsPct = habitsTotal > 0 ? (habitsDone / habitsTotal) * 100 : 0
  const protocolPct = entry?.morning_completed ? 60 : 0

  const incompleteSections = [
    !entry?.morning_completed && { label: 'Morning Ritual', to: '/morning', icon: Sun },
    !entry?.evening_completed && { label: 'Evening Review', to: '/evening', icon: Moon },
    habitsDone < habitsTotal && { label: `Habits (${habitsDone}/${habitsTotal})`, to: '/habits', icon: CheckSquare },
  ].filter(Boolean) as Array<{ label: string; to: string; icon: any }>

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-8 pt-10 pb-4">
        <p className="text-text-muted text-sm mb-1">{formatDate(today())}</p>
        <h1 className="text-2xl font-semibold text-text-primary">Good morning.</h1>
      </div>

      <div className="px-8 py-4 space-y-6">
        {/* Identity Statement */}
        {identity && (
          <div className="bg-surface-1 rounded-xl p-5 border border-surface-2">
            <div className="flex gap-3">
              <Quote className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
              <p className="text-text-primary text-sm italic leading-relaxed">{identity.content}</p>
            </div>
          </div>
        )}

        {/* Completion Rings */}
        <div className="card">
          <p className="section-title mb-5">Today's Progress</p>
          <div className="flex justify-around">
            <CompletionRing
              pct={morningPct} color="#c9a84c"
              icon={<Sun className="w-5 h-5" strokeWidth={1.5} />}
              label="Morning" done={!!entry?.morning_completed}
              onClick={() => navigate('/morning')}
            />
            <CompletionRing
              pct={eveningPct} color="#8b7ab8"
              icon={<Moon className="w-5 h-5" strokeWidth={1.5} />}
              label="Evening" done={!!entry?.evening_completed}
              onClick={() => navigate('/evening')}
            />
            <CompletionRing
              pct={habitsPct} color="#6b8f71"
              icon={<CheckSquare className="w-5 h-5" strokeWidth={1.5} />}
              label="Habits" done={habitsDone === habitsTotal && habitsTotal > 0}
              onClick={() => navigate('/habits')}
            />
            <CompletionRing
              pct={protocolPct} color="#6b7fa3"
              icon={<Activity className="w-5 h-5" strokeWidth={1.5} />}
              label="Protocols" done={false}
              onClick={() => navigate('/protocols')}
            />
          </div>
        </div>

        {/* Quick stats row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card text-center">
            <div className="text-2xl font-light text-accent-gold">{masteryHours.toFixed(1)}</div>
            <div className="text-xs text-text-muted mt-1">mastery hrs / week</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-light text-accent-sage">{habitsDone}</div>
            <div className="text-xs text-text-muted mt-1">habits done today</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-light text-accent-lavender">{skills.length}</div>
            <div className="text-xs text-text-muted mt-1">skills in practice</div>
          </div>
        </div>

        {/* Incomplete sections */}
        {incompleteSections.length > 0 && (
          <div className="space-y-2">
            <p className="section-title">Still to complete</p>
            {incompleteSections.map(({ label, to, icon: Icon }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="w-full flex items-center justify-between card-hover"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-text-secondary" strokeWidth={1.5} />
                  <span className="text-sm text-text-primary">{label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </button>
            ))}
          </div>
        )}

        {incompleteSections.length === 0 && (
          <div className="card text-center py-6">
            <Flame className="w-6 h-6 text-accent-gold mx-auto mb-2" />
            <p className="text-text-primary text-sm font-medium">All complete for today.</p>
            <p className="text-text-muted text-xs mt-1">You showed up. That's everything.</p>
          </div>
        )}
      </div>
    </div>
  )
}
