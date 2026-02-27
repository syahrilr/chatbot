import { cn } from '@/lib/utils'
import { MoreHorizontal } from 'lucide-react'

type BadgeVariant = 'green' | 'amber' | 'red' | 'blue' | 'gray'

interface ChartCardProps {
  title:       string
  subtitle?:   string
  badge?:      string
  badgeVariant?: BadgeVariant
  children:    React.ReactNode
  className?:  string
  headerRight?: React.ReactNode
  action?:     boolean // Show generic action button
}

const badgeStyles: Record<BadgeVariant, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
  amber: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
  red:   'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
  blue:  'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
  gray:  'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
}

export function ChartCard({
  title, subtitle, badge, badgeVariant = 'green',
  children, className, headerRight, action = false
}: ChartCardProps) {
  return (
    <div className={cn(
      'flex flex-col bg-card border border-border rounded-xl shadow-sm overflow-hidden',
      className
    )}>
      {/* Header Section */}
      <div className="flex items-start justify-between p-5 border-b border-border/40 bg-card/50">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {badge && (
              <span className={cn(
                'text-[10px] px-2 py-0.5 rounded-full border font-medium',
                badgeStyles[badgeVariant]
              )}>
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] text-muted-foreground">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 pl-4">
          {headerRight}
          {action && (
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 w-full min-w-0">
        {children}
      </div>
    </div>
  )
}
