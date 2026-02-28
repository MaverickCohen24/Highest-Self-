import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { Dashboard } from './components/dashboard/Dashboard'
import { MorningFlow } from './components/morning/MorningFlow'
import { EveningReview } from './components/evening/EveningReview'
import { HabitTracker } from './components/habits/HabitTracker'
import { Protocols } from './components/protocols/Protocols'
import { MasteryMap } from './components/mastery/MasteryMap'
import { CreativeSpace } from './components/creative/CreativeSpace'
import { ReflectionsPage } from './components/reflections/ReflectionsPage'
import { WeeklyReview } from './components/weekly/WeeklyReview'
import { useDailyStore } from './stores/dailyStore'
import { useHabitStore } from './stores/habitStore'
import { useMasteryStore } from './stores/masteryStore'

export default function App() {
  const initDaily = useDailyStore(s => s.initialize)
  const initHabits = useHabitStore(s => s.initialize)
  const initMastery = useMasteryStore(s => s.initialize)

  useEffect(() => {
    initDaily()
    initHabits()
    initMastery()
  }, [])

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/morning" element={<MorningFlow />} />
        <Route path="/evening" element={<EveningReview />} />
        <Route path="/habits" element={<HabitTracker />} />
        <Route path="/protocols" element={<Protocols />} />
        <Route path="/mastery" element={<MasteryMap />} />
        <Route path="/creative" element={<CreativeSpace />} />
        <Route path="/reflections" element={<ReflectionsPage />} />
        <Route path="/weekly" element={<WeeklyReview />} />
      </Route>
    </Routes>
  )
}
