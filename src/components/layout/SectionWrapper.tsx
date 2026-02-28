import { ReactNode } from 'react'

interface Props {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  scrollable?: boolean
}

export function SectionWrapper({ title, subtitle, action, children, className = '', scrollable = true }: Props) {
  return (
    <div className={`flex flex-col h-full ${className}`}>
      <header className="shrink-0 flex items-end justify-between px-8 pt-8 pb-4 border-b border-surface-2">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
          {subtitle && <p className="text-sm text-text-secondary mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </header>
      <div className={`flex-1 ${scrollable ? 'overflow-y-auto' : 'overflow-hidden'} px-8 py-6`}>
        {children}
      </div>
    </div>
  )
}
