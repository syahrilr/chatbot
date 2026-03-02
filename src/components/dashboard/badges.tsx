import { cn, severityBg, sourceTypeBadge } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'

// ── Color Badge ───────────────────────────────────────────────
type BadgeColor = 'green' | 'amber' | 'red' | 'blue' | 'gold' | 'gray'

interface ColorBadgeProps {
  children:   React.ReactNode
  color?:     BadgeColor
  dot?:       boolean
  className?: string
}

const badgeColors: Record<BadgeColor, string> = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  amber: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  red:   'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  blue:  'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  gold:  'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  gray:  'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
}

const dotColors: Record<BadgeColor, string> = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red:   'bg-red-500',
  blue:  'bg-blue-500',
  gold:  'bg-yellow-500',
  gray:  'bg-slate-400',
}

export function ColorBadge({ children, color = 'gray', dot = false, className }: ColorBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[11px] font-semibold gap-1.5 font-mono',
        badgeColors[color],
        className
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[color])} />}
      {children}
    </Badge>
  )
}

// ── Severity Badge ─────────────────────────────────────────────
export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <Badge
      variant="outline"
      className={cn('text-[11px] font-semibold gap-1.5 font-mono', severityBg(severity))}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
      {severity}
    </Badge>
  )
}

// ── Source Type Badge ──────────────────────────────────────────
export function SourceTypeBadge({ sourceType }: { sourceType: string }) {
  return (
    <Badge
      variant="outline"
      className={cn('text-[11px] font-semibold font-mono', sourceTypeBadge(sourceType))}
    >
      {sourceType}
    </Badge>
  )
}

// ── Machine Status Dot ─────────────────────────────────────────
export function MachineStatusDot({
  status,
  hasActiveDowntime,
}: {
  status: string
  hasActiveDowntime: boolean
}) {
  if (hasActiveDowntime) {
    return (
      <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse" />
    )
  }
  if (status === 'ACTIVE') {
    return (
      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(74,222,128,0.5)] animate-pulse" />
    )
  }
  return <span className="w-2 h-2 rounded-full bg-muted-foreground/40" />
}

// ── Progress Bar ───────────────────────────────────────────────
interface ProgressBarProps {
  label:    string
  value:    number   // 0-100
  max?:     number
  unit?:    string
  variant?: 'green' | 'amber' | 'red' | 'blue'
}

const progressColors: Record<string, string> = {
  green: '[&>div]:bg-emerald-500',
  amber: '[&>div]:bg-amber-500',
  red:   '[&>div]:bg-red-500',
  blue:  '[&>div]:bg-blue-500',
}

const labelColors: Record<string, string> = {
  green: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  red:   'text-red-600 dark:text-red-400',
  blue:  'text-blue-600 dark:text-blue-400',
}

export function ProgressBar({ label, value, max = 100, unit = '%', variant = 'green' }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100)
  const auto = pct > 85 ? 'green' : pct > 60 ? 'amber' : 'red'
  const v = variant ?? auto

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn('font-mono text-xs', labelColors[v])}>
          {value.toFixed(0)}{unit}
        </span>
      </div>
      <Progress
        value={pct}
        className={cn('h-1.5', progressColors[v])}
      />
    </div>
  )
}

// ── Skeleton Components ────────────────────────────────────────
export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <Skeleton className="h-10 w-10 rounded-lg" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-3 w-20" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-1 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  )
}
