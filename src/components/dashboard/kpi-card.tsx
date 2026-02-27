import { cn, trendColor, trendIcon } from '@/lib/utils'

type Color = 'green' | 'amber' | 'blue' | 'gold' | 'red'

interface KPICardProps {
  label:     string
  value:     string | number
  unit?:     string
  trend?:    string | number
  trendLabel?: string
  icon:      string
  color?:    Color
  className?: string
}

const colorMap: Record<Color, { bg: string; text: string; iconBg: string; border: string }> = {
  green: {
    bg: 'hover:shadow-[0_4px_20px_-12px_rgba(34,197,94,0.3)]',
    text: 'text-emerald-600 dark:text-emerald-400',
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
    border: 'group-hover:border-emerald-200 dark:group-hover:border-emerald-800',
  },
  amber: {
    bg: 'hover:shadow-[0_4px_20px_-12px_rgba(245,158,11,0.3)]',
    text: 'text-amber-600 dark:text-amber-400',
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
    border: 'group-hover:border-amber-200 dark:group-hover:border-amber-800',
  },
  blue: {
    bg: 'hover:shadow-[0_4px_20px_-12px_rgba(59,130,246,0.3)]',
    text: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    border: 'group-hover:border-blue-200 dark:group-hover:border-blue-800',
  },
  gold: {
    bg: 'hover:shadow-[0_4px_20px_-12px_rgba(234,179,8,0.3)]',
    text: 'text-yellow-600 dark:text-yellow-400',
    iconBg: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
    border: 'group-hover:border-yellow-200 dark:group-hover:border-yellow-800',
  },
  red: {
    bg: 'hover:shadow-[0_4px_20px_-12px_rgba(239,68,68,0.3)]',
    text: 'text-red-600 dark:text-red-400',
    iconBg: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    border: 'group-hover:border-red-200 dark:group-hover:border-red-800',
  },
}

export function KPICard({ label, value, unit, trend, trendLabel, icon, color = 'green', className }: KPICardProps) {
  const c = colorMap[color]
  const tNum = trend !== undefined ? Number(trend) : undefined

  return (
    <div className={cn(
      'group relative p-5 rounded-xl border border-border bg-card transition-all duration-300',
      'hover:-translate-y-1',
      c.bg, c.border,
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        {/* Icon with soft background */}
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center text-lg shadow-sm', c.iconBg)}>
          {icon}
        </div>

        {/* Trend Indicator */}
        {tNum !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-full bg-background border border-border',
            trendColor(tNum)
          )}>
            <span>{trendIcon(tNum)}</span>
            <span>{Math.abs(tNum)}%</span>
          </div>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider font-mono">
          {label}
        </p>
        <div className="flex items-baseline gap-1.5">
          <h3 className={cn('text-2xl font-bold tracking-tight', c.text)}>
            {value}
          </h3>
          {unit && (
            <span className="text-xs font-medium text-muted-foreground self-end mb-1">
              {unit}
            </span>
          )}
        </div>
      </div>

      {trendLabel && (
        <div className="mt-3 pt-3 border-t border-dashed border-border">
          <p className="text-[10px] text-muted-foreground">
            {trendLabel}
          </p>
        </div>
      )}
    </div>
  )
}
