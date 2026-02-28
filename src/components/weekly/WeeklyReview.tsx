import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Calendar } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import { WeeklyReview as WeeklyReviewType } from '../../types'
import { today, getWeekStart, getWeekEnd, formatDateShort, daysAgo } from '../../utils/date'
import { SectionWrapper } from '../layout/SectionWrapper'

const WEEKLY_PROMPTS = [
  "What patterns repeated this week?",
  "What would Greene's Rational Observer see that you couldn't see in the moment?",
  "What law of power did you live or violate?",
  "How did your identity evolve this week?",
  "What will you adjust next week?",
]

interface WeekStats {
  habitScore: number
  masteryHours: number
  protocols: { sleepDays: number; workoutDays: number; meditationDays: number }
}

export function WeeklyReview() {
  const weekStart = getWeekStart()
  const weekEnd = getWeekEnd(weekStart)
  const [review, setReview] = useState<Partial<WeeklyReviewType>>({})
  const [stats, setStats] = useState<WeekStats>({ habitScore: 0, masteryHours: 0, protocols: { sleepDays: 0, workoutDays: 0, meditationDays: 0 } })
  const [saving, setSaving] = useState(false)
  const [habitTrend, setHabitTrend] = useState<Array<{ day: string; pct: number }>>([])
  const [masteryData, setMasteryData] = useState<Array<{ week: string; hours: number }>>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    // Load weekly review
    const r = await window.api.reflections.getWeeklyReview(weekStart)
    if (r) setReview(r)

    // Load stats
    const [masteryHours, protocols] = await Promise.all([
      window.api.mastery.weeklyHours(weekStart, weekEnd),
      window.api.protocols.weeklyScore(weekStart, weekEnd),
    ])

    // Habit score: get completions for week
    const habits = await window.api.habits.getAll()
    const totalPossible = habits.length * 7
    let totalDone = 0
    const trendData: Array<{ day: string; pct: number }> = []

    for (let i = 6; i >= 0; i--) {
      const d = daysAgo(i)
      const comps = await window.api.habits.getCompletions(d)
      const dayDone = comps.filter((c: any) => c.completed).length
      totalDone += dayDone
      trendData.push({
        day: formatDateShort(d),
        pct: habits.length > 0 ? Math.round((dayDone / habits.length) * 100) : 0
      })
    }

    const habitScore = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0
    setStats({ habitScore, masteryHours, protocols })
    setHabitTrend(trendData)

    // Mastery trend (last 4 weeks)
    const mData: Array<{ week: string; hours: number }> = []
    for (let i = 3; i >= 0; i--) {
      const ws = getWeekStart(daysAgo(i * 7))
      const we = getWeekEnd(ws)
      const h = await window.api.mastery.weeklyHours(ws, we)
      mData.push({ week: formatDateShort(ws), hours: parseFloat(h.toFixed(1)) })
    }
    setMasteryData(mData)
  }

  const handleSave = async () => {
    setSaving(true)
    const saved = await window.api.reflections.saveWeeklyReview(weekStart, {
      ...review,
      habit_score: stats.habitScore,
      mastery_hours: stats.masteryHours,
      protocol_score: ((stats.protocols.sleepDays + stats.protocols.workoutDays + stats.protocols.meditationDays) / 21) * 100,
    })
    setReview(saved)
    setSaving(false)
  }

  const protocolScore = Math.round(
    ((stats.protocols.sleepDays + stats.protocols.workoutDays + stats.protocols.meditationDays) / 21) * 100
  )

  return (
    <SectionWrapper title="Weekly Review" subtitle={`${formatDateShort(weekStart)} — ${formatDateShort(weekEnd)}`}>
      <div className="space-y-6">
        {/* Auto stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card text-center">
            <div className="text-3xl font-light text-accent-sage mb-1">{stats.habitScore}%</div>
            <div className="text-xs text-text-muted">Habit Score</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-light text-accent-gold mb-1">{stats.masteryHours.toFixed(1)}h</div>
            <div className="text-xs text-text-muted">Mastery Hours</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-light text-accent-slate mb-1">{protocolScore}%</div>
            <div className="text-xs text-text-muted">Protocol Score</div>
          </div>
        </div>

        {/* Protocol breakdown */}
        <div className="card">
          <p className="section-title mb-3">Protocol Breakdown</p>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-light text-accent-lavender">{stats.protocols.sleepDays}</div>
              <div className="text-xs text-text-muted">Sleep logs</div>
            </div>
            <div>
              <div className="text-2xl font-light text-accent-ember">{stats.protocols.workoutDays}</div>
              <div className="text-xs text-text-muted">Workouts</div>
            </div>
            <div>
              <div className="text-2xl font-light text-accent-sage">{stats.protocols.meditationDays}</div>
              <div className="text-xs text-text-muted">Meditation days</div>
            </div>
          </div>
        </div>

        {/* Habit trend chart */}
        {habitTrend.length > 0 && (
          <div className="card">
            <p className="section-title mb-3">Habit Completion (7 days)</p>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={habitTrend} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="day" tick={{ fill: '#5a5855', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a5855', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#1e1e1e', border: '1px solid #2e2e2e', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#a8a5a0' }}
                  formatter={(v: any) => [`${v}%`, 'Complete']}
                />
                <Bar dataKey="pct" fill="#6b8f71" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Mastery trend */}
        {masteryData.length > 0 && (
          <div className="card">
            <p className="section-title mb-3">Mastery Hours (4 weeks)</p>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={masteryData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="week" tick={{ fill: '#5a5855', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a5855', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e1e1e', border: '1px solid #2e2e2e', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#a8a5a0' }}
                  formatter={(v: any) => [`${v}h`, 'Hours']}
                />
                <Line type="monotone" dataKey="hours" stroke="#c9a84c" strokeWidth={2} dot={{ fill: '#c9a84c', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Reflection prompts */}
        <div className="card space-y-4">
          <p className="section-title">Weekly Reflection</p>

          {[
            { key: 'wins', label: 'This week\'s wins', placeholder: 'What went right? What are you proud of?' },
            { key: 'patterns', label: 'Patterns I noticed', placeholder: 'What repeated? What is your Rational Observer seeing?' },
            { key: 'strategic_lesson', label: 'Strategic lesson', placeholder: 'What would Greene say you should learn?' },
            { key: 'identity_evolution', label: 'Identity evolution', placeholder: 'How did you become more of who you\'re becoming?' },
            { key: 'creative_output', label: 'Creative output', placeholder: 'What did you create, observe, or imagine?' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-xs text-text-muted block mb-1">{label}</label>
              <textarea
                className="textarea-field min-h-[80px]"
                placeholder={placeholder}
                value={(review as any)[key] || ''}
                onChange={e => setReview(r => ({ ...r, [key]: e.target.value }))}
              />
            </div>
          ))}

          <button className="btn-primary w-full" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Weekly Review'}
          </button>
        </div>
      </div>
    </SectionWrapper>
  )
}
