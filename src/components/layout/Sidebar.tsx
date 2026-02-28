import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Sun, Moon, CheckSquare, Activity,
  Map, Palette, BookOpen, BarChart3, Flame
} from 'lucide-react'
import { useDailyStore } from '../../stores/dailyStore'
import { useHabitStore } from '../../stores/habitStore'
import { today } from '../../utils/date'
import { cn } from '../../utils/cn'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Today' },
  { to: '/morning', icon: Sun, label: 'Morning' },
  { to: '/evening', icon: Moon, label: 'Evening' },
  { to: '/habits', icon: CheckSquare, label: 'Habits' },
  { to: '/protocols', icon: Activity, label: 'Protocols' },
  { to: '/mastery', icon: Map, label: 'Mastery' },
  { to: '/creative', icon: Palette, label: 'Creative' },
  { to: '/reflections', icon: BookOpen, label: 'Reflect' },
  { to: '/weekly', icon: BarChart3, label: 'Weekly' },
]

export function Sidebar() {
  const location = useLocation()
  const { entry } = useDailyStore()
  const { completions, habits } = useHabitStore()

  const morningDone = !!entry?.morning_completed
  const eveningDone = !!entry?.evening_completed
  const habitsTotal = habits.length
  const habitsDone = completions.filter(c => c.completed).length

  const getIndicator = (to: string) => {
    if (to === '/morning') return morningDone
    if (to === '/evening') return eveningDone
    if (to === '/habits') return habitsTotal > 0 && habitsDone === habitsTotal
    return false
  }

  return (
    <aside className="w-16 flex flex-col items-center py-4 bg-surface-1 border-r border-surface-2 shrink-0">
      {/* Logo */}
      <div className="mb-6 mt-6">
        <Flame className="w-5 h-5 text-accent-gold" strokeWidth={1.5} />
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          const done = getIndicator(to)
          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'relative flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl transition-all group',
                active
                  ? 'bg-surface-3 text-text-primary'
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface-2'
              )}
              title={label}
            >
              <Icon className="w-4.5 h-4.5" strokeWidth={active ? 2 : 1.5} />
              <span className="text-[9px] font-medium leading-none">{label}</span>
              {done && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent-sage" />
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Date display */}
      <div className="mt-auto text-text-muted text-[9px] text-center leading-tight px-1">
        {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </div>
    </aside>
  )
}
