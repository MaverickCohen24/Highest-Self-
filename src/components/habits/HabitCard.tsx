import { useState } from 'react'
import { Flame, ChevronDown, ChevronUp } from 'lucide-react'
import { HabitWithCompletion } from '../../types'
import { cn } from '../../utils/cn'

interface Props {
  habit: HabitWithCompletion & { streak: number }
  onToggle: (completed: boolean, satisfaction?: number) => void
}

export function HabitCard({ habit, onToggle }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [satisfaction, setSatisfaction] = useState<number>(habit.satisfaction || 0)
  const done = !!habit.completed

  const handleToggle = () => {
    const newDone = !done
    onToggle(newDone, newDone ? satisfaction || undefined : undefined)
  }

  return (
    <div className={cn('card transition-all', done && 'opacity-75')}>
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className={cn(
            'w-6 h-6 rounded-lg border-2 shrink-0 flex items-center justify-center transition-all',
            done
              ? 'bg-accent-sage border-accent-sage'
              : 'border-surface-4 hover:border-accent-sage'
          )}
        >
          {done && <span className="text-white text-xs font-bold">✓</span>}
        </button>

        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-medium', done ? 'text-text-secondary line-through' : 'text-text-primary')}>
            {habit.name}
          </p>
          {habit.identity_statement && (
            <p className="text-xs text-text-muted mt-0.5 truncate italic">{habit.identity_statement}</p>
          )}
        </div>

        {/* Streak */}
        {habit.streak > 0 && (
          <div className="flex items-center gap-1 text-accent-ember shrink-0">
            <Flame className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="text-xs font-medium">{habit.streak}</span>
          </div>
        )}

        <button
          onClick={() => setExpanded(e => !e)}
          className="text-text-muted hover:text-text-secondary transition-colors shrink-0"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-surface-3 space-y-3 animate-fade-up">
          {habit.cue && (
            <div className="text-xs">
              <span className="text-text-muted">When </span>
              <span className="text-text-secondary">{habit.cue}</span>
            </div>
          )}
          {habit.two_minute_version && (
            <div className="text-xs bg-surface-3 rounded-lg px-3 py-2">
              <span className="text-accent-gold">2-min version: </span>
              <span className="text-text-secondary">{habit.two_minute_version}</span>
            </div>
          )}

          {done && (
            <div>
              <p className="text-xs text-text-muted mb-2">Satisfaction (4th Law — Make it Satisfying)</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => { setSatisfaction(n); onToggle(true, n) }}
                    className={cn(
                      'w-8 h-8 rounded-lg text-sm transition-all',
                      satisfaction === n
                        ? 'bg-accent-gold text-surface font-bold'
                        : 'bg-surface-3 text-text-secondary hover:bg-surface-4'
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
