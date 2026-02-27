import { cn, severityBg, sourceTypeBadge } from '@/lib/utils'

// ── Generic Badge ────────────────────────────────────────────
type BadgeColor = 'green' | 'amber' | 'red' | 'blue' | 'gold' | 'gray'

interface BadgeProps {
  children: React.ReactNode
  color?:   BadgeColor
  dot?:     boolean
  className?: string
}

const badgeColors: Record<BadgeColor, string> = {
  green: 'bg-brand-green/10 border-brand-green/20 text-brand-green',
  amber: 'bg-brand-amber/10 border-brand-amber/20 text-brand-amber-2',
  red:   'bg-brand-red/10 border-brand-red/20 text-brand-red-2',
  blue:  'bg-brand-blue/10 border-brand-blue/20 text-brand-blue',
  gold:  'bg-brand-gold/10 border-brand-gold/20 text-brand-gold-2',
  gray:  'bg-border/30 border-border-2 text-text-3',
}

const dotColors: Record<BadgeColor, string> = {
  green: 'bg-brand-green',
  amber: 'bg-brand-amber',
  red:   'bg-brand-red',
  blue:  'bg-brand-blue',
  gold:  'bg-brand-gold',
  gray:  'bg-text-3',
}

export function Badge({ children, color = 'gray', dot = false, className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border font-mono-custom',
      badgeColors[color],
      className
    )}>
      {dot && <span className={cn('w-1.25 h-1.25 rounded-full shrink-0', dotColors[color])} />}
      {children}
    </span>
  )
}

// ── Severity Badge ────────────────────────────────────────────
export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border font-mono-custom',
      severityBg(severity)
    )}>
      <span className="w-1.25 h-1.25 rounded-full bg-current shrink-0" />
      {severity}
    </span>
  )
}

// ── Source Type Badge ─────────────────────────────────────────
export function SourceTypeBadge({ sourceType }: { sourceType: string }) {
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border font-mono-custom',
      sourceTypeBadge(sourceType)
    )}>
      {sourceType}
    </span>
  )
}

// ── Machine Status Dot ────────────────────────────────────────
export function MachineStatusDot({ status, hasActiveDowntime }: { status: string; hasActiveDowntime: boolean }) {
  if (hasActiveDowntime) {
    return <span className="w-2 h-2 rounded-full bg-brand-amber shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse-slow" />
  }
  if (status === 'ACTIVE') {
    return <span className="w-2 h-2 rounded-full bg-brand-green-2 shadow-[0_0_8px_rgba(74,222,128,0.5)] animate-pulse-slow" />
  }
  return <span className="w-2 h-2 rounded-full bg-text-3" />
}

// ── Progress Bar ─────────────────────────────────────────────
interface ProgressBarProps {
  label:    string
  value:    number   // 0-100
  max?:     number
  unit?:    string
  variant?: 'green' | 'amber' | 'red' | 'blue'
}

const barColors = {
  green: 'from-brand-green-d to-brand-green',
  amber: 'from-brand-amber to-brand-amber-2',
  red:   'from-brand-red to-brand-red-2',
  blue:  'from-sky-600 to-brand-blue',
}

const labelColors = {
  green: 'text-brand-green',
  amber: 'text-brand-amber-2',
  red:   'text-brand-red-2',
  blue:  'text-brand-blue',
}

export function ProgressBar({ label, value, max = 100, unit = '%', variant = 'green' }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100)
  const auto = pct > 100 ? 'red' : pct > 85 ? 'green' : pct > 60 ? 'amber' : 'red'
  const v = variant ?? auto

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-text-2">{label}</span>
        <span className={cn('font-mono-custom text-xs', labelColors[v])}>
          {value.toFixed(0)}{unit}
        </span>
      </div>
      <div className="h-1.25 bg-border-2 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full bg-linear-to-r transition-all duration-1000', barColors[v])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

// ── Skeleton ─────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />
}

export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <Skeleton className="h-10 w-10 rounded-[10px]" />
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
