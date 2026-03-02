import { cn, trendColor, trendIcon } from '@/lib/utils'

type Color = 'green' | 'amber' | 'blue' | 'gold' | 'red'

interface KPICardProps {
  label:       string
  value:       string | number
  unit?:       string
  trend?:      string | number
  trendLabel?: string
  icon:        string
  color?:      Color
  className?:  string
}

const colorMap: Record<Color, {
  gradient:   string   // subtle card bg tint
  glow:       string   // hover drop-shadow
  accent:     string   // top strip + dot gradient
  valueText:  string   // large value color
  iconRing:   string   // icon container bg + text
  trendPill:  string   // trend badge bg/border/text
  hoverBorder: string  // border on hover
}> = {
  green: {
    gradient:   'from-emerald-500/[0.06] via-card to-card',
    glow:       'hover:shadow-[0_12px_32px_-8px_rgba(16,185,129,0.35)]',
    accent:     'from-emerald-500 to-emerald-400',
    valueText:  'text-emerald-600 dark:text-emerald-400',
    iconRing:   'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/35 dark:text-emerald-400 ring-emerald-200/60 dark:ring-emerald-700/40',
    trendPill:  'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/25 dark:border-emerald-700/60',
    hoverBorder: 'hover:border-emerald-200 dark:hover:border-emerald-700/70',
  },
  amber: {
    gradient:   'from-amber-500/[0.06] via-card to-card',
    glow:       'hover:shadow-[0_12px_32px_-8px_rgba(245,158,11,0.35)]',
    accent:     'from-amber-500 to-amber-400',
    valueText:  'text-amber-600 dark:text-amber-400',
    iconRing:   'bg-amber-100 text-amber-600 dark:bg-amber-900/35 dark:text-amber-400 ring-amber-200/60 dark:ring-amber-700/40',
    trendPill:  'bg-amber-50 border-amber-200 dark:bg-amber-900/25 dark:border-amber-700/60',
    hoverBorder: 'hover:border-amber-200 dark:hover:border-amber-700/70',
  },
  blue: {
    gradient:   'from-blue-500/[0.06] via-card to-card',
    glow:       'hover:shadow-[0_12px_32px_-8px_rgba(59,130,246,0.35)]',
    accent:     'from-blue-500 to-blue-400',
    valueText:  'text-blue-600 dark:text-blue-400',
    iconRing:   'bg-blue-100 text-blue-600 dark:bg-blue-900/35 dark:text-blue-400 ring-blue-200/60 dark:ring-blue-700/40',
    trendPill:  'bg-blue-50 border-blue-200 dark:bg-blue-900/25 dark:border-blue-700/60',
    hoverBorder: 'hover:border-blue-200 dark:hover:border-blue-700/70',
  },
  gold: {
    gradient:   'from-yellow-500/[0.06] via-card to-card',
    glow:       'hover:shadow-[0_12px_32px_-8px_rgba(234,179,8,0.35)]',
    accent:     'from-yellow-500 to-yellow-400',
    valueText:  'text-yellow-600 dark:text-yellow-400',
    iconRing:   'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/35 dark:text-yellow-400 ring-yellow-200/60 dark:ring-yellow-700/40',
    trendPill:  'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/25 dark:border-yellow-700/60',
    hoverBorder: 'hover:border-yellow-200 dark:hover:border-yellow-700/70',
  },
  red: {
    gradient:   'from-red-500/[0.06] via-card to-card',
    glow:       'hover:shadow-[0_12px_32px_-8px_rgba(239,68,68,0.35)]',
    accent:     'from-red-500 to-red-400',
    valueText:  'text-red-600 dark:text-red-400',
    iconRing:   'bg-red-100 text-red-600 dark:bg-red-900/35 dark:text-red-400 ring-red-200/60 dark:ring-red-700/40',
    trendPill:  'bg-red-50 border-red-200 dark:bg-red-900/25 dark:border-red-700/60',
    hoverBorder: 'hover:border-red-200 dark:hover:border-red-700/70',
  },
}

export function KPICard({
  label, value, unit, trend, trendLabel,
  icon, color = 'green', className,
}: KPICardProps) {
  const c    = colorMap[color]
  const tNum = trend !== undefined ? Number(trend) : undefined

  return (
    <div className={cn(
      'group relative overflow-hidden rounded-2xl border border-border bg-linear-to-br',
      'transition-all duration-300 ease-out cursor-default select-none',
      'hover:-translate-y-1',
      c.gradient,
      c.glow,
      c.hoverBorder,
      className,
    )}>

      {/* ── Top accent bar (2 px gradient line) ──────────── */}
      <div className={cn(
        'absolute inset-x-0 top-0 h-[2.5px] bg-linear-to-r opacity-80',
        c.accent,
      )} />

      {/* ── Ambient background orb ───────────────────────── */}
      <div className={cn(
        'absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl pointer-events-none opacity-[0.12] bg-linear-to-br',
        c.accent,
      )} />

      <div className="relative px-5 pt-6 pb-5">

        {/* ── Row 1: icon  ·  trend pill ───────────────────── */}
        <div className="flex items-start justify-between mb-5">
          <div className={cn(
            'w-11 h-11 rounded-xl flex items-center justify-center text-[22px]',
            'shadow-sm ring-1',
            c.iconRing,
          )}>
            {icon}
          </div>

          {tNum !== undefined && (
            <div className={cn(
              'flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.25 rounded-full border',
              c.trendPill,
              trendColor(tNum),
            )}>
              <span className="text-[10px] leading-none">{trendIcon(tNum)}</span>
              <span>{Math.abs(tNum).toFixed(1)}%</span>
            </div>
          )}
        </div>

        {/* ── Row 2: label ──────────────────────────────────── */}
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground font-mono mb-1.5 truncate">
          {label}
        </p>

        {/* ── Row 3: big value + unit ───────────────────────── */}
        <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
          <span className={cn(
            'text-[1.75rem] font-extrabold tracking-tight leading-none tabular-nums',
            c.valueText,
          )}>
            {value}
          </span>
          {unit && (
            <span className="text-[11px] font-medium text-muted-foreground leading-tight max-w-40 truncate">
              {unit}
            </span>
          )}
        </div>

        {/* ── Row 4: trend label footer ─────────────────────── */}
        {trendLabel && (
          <div className="flex items-center gap-2 mt-4 pt-3.5 border-t border-border/50">
            {/* tiny colored dot */}
            <span className={cn(
              'inline-block w-1.5 h-1.5 rounded-full shrink-0 bg-linear-to-br',
              c.accent,
            )} />
            <p className="text-[10px] text-muted-foreground leading-none">{trendLabel}</p>
          </div>
        )}
      </div>
    </div>
  )
}
