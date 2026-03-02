import { cn } from '@/lib/utils'
import { MoreHorizontal } from 'lucide-react'

type BadgeVariant = 'green' | 'amber' | 'red' | 'blue' | 'gray'

interface ChartCardProps {
  title:         string
  subtitle?:     string
  badge?:        string
  badgeVariant?: BadgeVariant
  children:      React.ReactNode
  className?:    string
  headerRight?:  React.ReactNode
  action?:       boolean
}

const badgeStyles: Record<BadgeVariant, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
  amber: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
  red:   'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
  blue:  'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
  gray:  'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
}

// Accent line color per badge variant
const accentColors: Record<BadgeVariant, string> = {
  green: 'from-emerald-500 to-emerald-400',
  amber: 'from-amber-500 to-amber-400',
  red:   'from-red-500 to-red-400',
  blue:  'from-blue-500 to-blue-400',
  gray:  'from-slate-400 to-slate-300',
}

export function ChartCard({
  title, subtitle, badge, badgeVariant = 'green',
  children, className, headerRight, action = false,
}: ChartCardProps) {
  return (
    <div className={cn(
      'group relative flex flex-col bg-card border border-border rounded-2xl shadow-sm overflow-hidden',
      'transition-shadow duration-200 hover:shadow-md',
      className,
    )}>
      {/* Top accent line */}
      {badge && (
        <div className={cn(
          'absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r opacity-60',
          accentColors[badgeVariant],
        )} />
      )}

      {/* Header */}
      <div className="flex items-start justify-between px-5 pt-5 pb-4">
        <div className="space-y-1 min-w-0 flex-1 pr-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-[13px] font-bold text-foreground tracking-tight">{title}</h3>
            {badge && (
              <span className={cn(
                'inline-flex items-center text-[9.5px] font-bold px-2 py-0.5 rounded-full border tracking-wide',
                badgeStyles[badgeVariant],
              )}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] text-muted-foreground leading-none">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {headerRight}
          {action && (
            <button className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted transition-all">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pb-5 flex-1 w-full min-w-0">
        {children}
      </div>
    </div>
  )
}
