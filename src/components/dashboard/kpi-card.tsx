'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { cn, trendColor, trendIcon } from '@/lib/utils'
import { X, TrendingUp, TrendingDown, Minus, Info } from 'lucide-react'

type Color = 'green' | 'amber' | 'blue' | 'gold' | 'red'

/* ── Detail types ─────────────────────────────────────── */
export interface KPIDetailRow {
  label:   string
  value:   string | number
  sub?:    string
  accent?: 'green' | 'amber' | 'red' | 'blue' | 'default'
}

export interface KPIDetail {
  description?: string
  rows?:        KPIDetailRow[]
  note?:        string
}

/* ── Color map ────────────────────────────────────────── */
const colorMap: Record<Color, {
  gradient:    string
  glow:        string
  accent:      string
  valueText:   string
  iconRing:    string
  trendPill:   string
  hoverBorder: string
}> = {
  green: {
    gradient:    'from-emerald-500/[0.06] via-card to-card',
    glow:        'hover:shadow-[0_12px_32px_-8px_rgba(16,185,129,0.35)]',
    accent:      'from-emerald-500 to-emerald-400',
    valueText:   'text-emerald-600 dark:text-emerald-400',
    iconRing:    'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/35 dark:text-emerald-400 ring-emerald-200/60 dark:ring-emerald-700/40',
    trendPill:   'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/25 dark:border-emerald-700/60',
    hoverBorder: 'hover:border-emerald-200 dark:hover:border-emerald-700/70',
  },
  amber: {
    gradient:    'from-amber-500/[0.06] via-card to-card',
    glow:        'hover:shadow-[0_12px_32px_-8px_rgba(245,158,11,0.35)]',
    accent:      'from-amber-500 to-amber-400',
    valueText:   'text-amber-600 dark:text-amber-400',
    iconRing:    'bg-amber-100 text-amber-600 dark:bg-amber-900/35 dark:text-amber-400 ring-amber-200/60 dark:ring-amber-700/40',
    trendPill:   'bg-amber-50 border-amber-200 dark:bg-amber-900/25 dark:border-amber-700/60',
    hoverBorder: 'hover:border-amber-200 dark:hover:border-amber-700/70',
  },
  blue: {
    gradient:    'from-blue-500/[0.06] via-card to-card',
    glow:        'hover:shadow-[0_12px_32px_-8px_rgba(59,130,246,0.35)]',
    accent:      'from-blue-500 to-blue-400',
    valueText:   'text-blue-600 dark:text-blue-400',
    iconRing:    'bg-blue-100 text-blue-600 dark:bg-blue-900/35 dark:text-blue-400 ring-blue-200/60 dark:ring-blue-700/40',
    trendPill:   'bg-blue-50 border-blue-200 dark:bg-blue-900/25 dark:border-blue-700/60',
    hoverBorder: 'hover:border-blue-200 dark:hover:border-blue-700/70',
  },
  gold: {
    gradient:    'from-yellow-500/[0.06] via-card to-card',
    glow:        'hover:shadow-[0_12px_32px_-8px_rgba(234,179,8,0.35)]',
    accent:      'from-yellow-500 to-yellow-400',
    valueText:   'text-yellow-600 dark:text-yellow-400',
    iconRing:    'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/35 dark:text-yellow-400 ring-yellow-200/60 dark:ring-yellow-700/40',
    trendPill:   'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/25 dark:border-yellow-700/60',
    hoverBorder: 'hover:border-yellow-200 dark:hover:border-yellow-700/70',
  },
  red: {
    gradient:    'from-red-500/[0.06] via-card to-card',
    glow:        'hover:shadow-[0_12px_32px_-8px_rgba(239,68,68,0.35)]',
    accent:      'from-red-500 to-red-400',
    valueText:   'text-red-600 dark:text-red-400',
    iconRing:    'bg-red-100 text-red-600 dark:bg-red-900/35 dark:text-red-400 ring-red-200/60 dark:ring-red-700/40',
    trendPill:   'bg-red-50 border-red-200 dark:bg-red-900/25 dark:border-red-700/60',
    hoverBorder: 'hover:border-red-200 dark:hover:border-red-700/70',
  },
}

const accentTextMap: Record<string, string> = {
  green:   'text-emerald-600 dark:text-emerald-400',
  amber:   'text-amber-600   dark:text-amber-400',
  red:     'text-red-600     dark:text-red-400',
  blue:    'text-blue-600    dark:text-blue-400',
  default: 'text-foreground',
}

/* ── Popup position type ─────────────────────────────── */
interface PopupPos {
  top?:    number
  bottom?: number
  left?:   number
  right?:  number
}

/* ── KPI Detail Popup (portaled, anchor-positioned) ──── */
function KPIDetailPopup({
  label, value, unit, icon, color, trend, trendLabel, detail, anchorRef, onClose,
}: {
  label: string; value: string | number; unit?: string
  icon: string; color: Color; trend?: string | number
  trendLabel?: string; detail: KPIDetail
  anchorRef: React.RefObject<HTMLDivElement | null>
  onClose: () => void
}) {
  const popupRef = useRef<HTMLDivElement>(null)
  const [pos, setPos]     = useState<PopupPos | null>(null)
  const [visible, setVisible] = useState(false)

  const POPUP_W = 320
  const POPUP_MAX_H = 480
  const GAP = 8

  const calcPosition = useCallback(() => {
    if (!anchorRef.current) return
    const rect  = anchorRef.current.getBoundingClientRect()
    const vw    = window.innerWidth
    const vh    = window.innerHeight

    // Horizontal: prefer aligning left edge of popup with left edge of card
    // But clamp so popup doesn't go off-screen
    let left = rect.left
    if (left + POPUP_W > vw - 12) left = vw - POPUP_W - 12
    if (left < 12) left = 12

    // Vertical: prefer below card, fall back to above if not enough room
    const spaceBelow = vh - rect.bottom - GAP
    const spaceAbove = rect.top - GAP

    let newPos: PopupPos
    if (spaceBelow >= 200 || spaceBelow >= spaceAbove) {
      // below
      newPos = { top: rect.bottom + GAP + window.scrollY, left: left + window.scrollX }
    } else {
      // above — anchor bottom of popup to top of card
      newPos = { bottom: vh - rect.top + GAP + (document.documentElement.scrollHeight - window.scrollY - vh), left: left + window.scrollX }
    }
    setPos(newPos)
    // Slight delay so layout is painted before we show (avoids flash)
    requestAnimationFrame(() => setVisible(true))
  }, [anchorRef])

  useEffect(() => {
    calcPosition()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const onResize = () => calcPosition()
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [calcPosition, onClose])

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        popupRef.current && !popupRef.current.contains(e.target as Node) &&
        anchorRef.current && !anchorRef.current.contains(e.target as Node)
      ) onClose()
    }
    // Use capture so it fires before other handlers
    document.addEventListener('mousedown', handler, true)
    return () => document.removeEventListener('mousedown', handler, true)
  }, [onClose, anchorRef])

  const c    = colorMap[color]
  const tNum = trend !== undefined ? Number(trend) : undefined

  if (!pos) return null

  const popup = (
    <div
      ref={popupRef}
      style={{
        position: 'absolute',
        width:    POPUP_W,
        maxHeight: POPUP_MAX_H,
        ...pos,
        opacity:   visible ? 1 : 0,
        transform: visible ? 'scale(1) translateY(0)' : 'scale(0.96) translateY(-6px)',
        transition: 'opacity 0.18s ease, transform 0.2s cubic-bezier(0.16,1,0.3,1)',
        zIndex: 9999,
      }}
      className="bg-background border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col"
    >
      {/* Accent bar */}
      <div className={cn('h-0.75 bg-linear-to-r shrink-0', c.accent)} />

      {/* Scrollable body */}
      <div className="overflow-y-auto flex-1">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center text-[20px] shrink-0 shadow-sm ring-1',
              c.iconRing,
            )}>
              {icon}
            </div>
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.13em] text-muted-foreground font-mono truncate">
                {label}
              </p>
              <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
                <span className={cn('text-[1.45rem] font-extrabold tracking-tight tabular-nums leading-none', c.valueText)}>
                  {value}
                </span>
                {unit && (
                  <span className="text-[10.5px] text-muted-foreground font-medium leading-none">{unit}</span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-all shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Trend badge */}
        {tNum !== undefined && (
          <div className="px-5 pb-3">
            <div className={cn(
              'inline-flex items-center gap-1.5 text-[10.5px] font-semibold px-2.5 py-1.5 rounded-full border',
              c.trendPill, trendColor(tNum),
            )}>
              {tNum > 0 ? <TrendingUp className="w-3 h-3" /> : tNum < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
              <span>{tNum > 0 ? '+' : ''}{tNum.toFixed(1)}%</span>
              {trendLabel && <span className="opacity-55">· {trendLabel}</span>}
            </div>
          </div>
        )}

        {(detail.description || detail.rows?.length || detail.note) && (
          <div className="h-px bg-border mx-5" />
        )}

        <div className="px-5 py-3.5 space-y-3">
          {/* Description */}
          {detail.description && (
            <p className="text-[11.5px] text-muted-foreground leading-relaxed">{detail.description}</p>
          )}

          {/* Rows */}
          {detail.rows && detail.rows.length > 0 && (
            <div className="rounded-xl border border-border overflow-hidden divide-y divide-border">
              {detail.rows.map((row, i) => (
                <div key={i} className="flex items-center justify-between px-3.5 py-2.5 bg-card hover:bg-muted/30 transition-colors">
                  <div className="min-w-0 mr-3">
                    <p className="text-[11px] font-medium text-muted-foreground truncate">{row.label}</p>
                    {row.sub && <p className="text-[9.5px] text-muted-foreground/50 mt-0.5">{row.sub}</p>}
                  </div>
                  <span className={cn('text-[12px] font-bold tabular-nums shrink-0', accentTextMap[row.accent ?? 'default'])}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Note */}
          {detail.note && (
            <div className="flex items-start gap-2 bg-muted/40 border border-border rounded-xl px-3 py-2.5">
              <Info className="w-3 h-3 text-muted-foreground/50 mt-0.5 shrink-0" />
              <p className="text-[10.5px] text-muted-foreground leading-relaxed">{detail.note}</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 px-5 pb-4 pt-0">
        <button
          onClick={onClose}
          className="w-full py-1.5 rounded-xl border border-border text-[11px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
        >
          Tutup
        </button>
      </div>
    </div>
  )

  // Portal to document.body so it escapes any overflow:hidden ancestors
  return typeof document !== 'undefined' ? createPortal(popup, document.body) : null
}

/* ── Main KPICard ─────────────────────────────────────── */
interface KPICardProps {
  label:       string
  value:       string | number
  unit?:       string
  trend?:      string | number
  trendLabel?: string
  icon:        string
  color?:      Color
  className?:  string
  detail?:     KPIDetail
}

export function KPICard({
  label, value, unit, trend, trendLabel,
  icon, color = 'green', className, detail,
}: KPICardProps) {
  const [open, setOpen]   = useState(false)
  const cardRef           = useRef<HTMLDivElement>(null)
  const c                 = colorMap[color]
  const tNum              = trend !== undefined ? Number(trend) : undefined
  const clickable         = !!detail

  return (
    <>
      <div
        ref={cardRef}
        onClick={() => clickable && setOpen(o => !o)}
        className={cn(
          'group relative overflow-hidden rounded-2xl border border-border bg-linear-to-br',
          'transition-all duration-300 ease-out select-none',
          'hover:-translate-y-1',
          clickable ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default',
          // Highlight ring when popup is open
          open ? 'ring-2 ring-offset-1 ring-primary/30' : '',
          c.gradient, c.glow, c.hoverBorder,
          className,
        )}
      >
        {/* Top accent bar */}
        <div className={cn('absolute inset-x-0 top-0 h-[2.5px] bg-linear-to-r opacity-80', c.accent)} />

        {/* Ambient orb */}
        <div className={cn(
          'absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl pointer-events-none opacity-[0.12] bg-linear-to-br',
          c.accent,
        )} />

        {/* Info hint icon */}
        {clickable && (
          <div className={cn(
            'absolute top-3.5 right-3.5 pointer-events-none transition-opacity duration-150',
            open ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
          )}>
            <div className={cn(
              'w-5 h-5 rounded-full flex items-center justify-center bg-linear-to-br text-white/90 shadow-sm',
              c.accent,
            )}>
              <Info className="w-2.5 h-2.5" />
            </div>
          </div>
        )}

        <div className="relative px-5 pt-6 pb-5">

          {/* Row 1: icon + trend pill */}
          <div className="flex items-start justify-between mb-5">
            <div className={cn(
              'w-11 h-11 rounded-xl flex items-center justify-center text-[22px] shadow-sm ring-1',
              c.iconRing,
            )}>
              {icon}
            </div>
            {tNum !== undefined && (
              <div className={cn(
                'flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.25 rounded-full border',
                c.trendPill, trendColor(tNum),
              )}>
                <span className="text-[10px] leading-none">{trendIcon(tNum)}</span>
                <span>{Math.abs(tNum).toFixed(1)}%</span>
              </div>
            )}
          </div>

          {/* Row 2: label */}
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground font-mono mb-1.5 truncate">
            {label}
          </p>

          {/* Row 3: value + unit */}
          <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
            <span className={cn('text-[1.75rem] font-extrabold tracking-tight leading-none tabular-nums', c.valueText)}>
              {value}
            </span>
            {unit && (
              <span className="text-[11px] font-medium text-muted-foreground leading-tight max-w-40 truncate">
                {unit}
              </span>
            )}
          </div>

          {/* Row 4: trend label or "Lihat detail" hint */}
          {trendLabel && !clickable && (
            <div className="flex items-center gap-2 mt-4 pt-3.5 border-t border-border/50">
              <span className={cn('inline-block w-1.5 h-1.5 rounded-full shrink-0 bg-linear-to-br', c.accent)} />
              <p className="text-[10px] text-muted-foreground leading-none">{trendLabel}</p>
            </div>
          )}
          {clickable && (
            <div className={cn(
              'flex items-center gap-2 mt-4 pt-3.5 border-t border-border/50',
              'transition-opacity duration-200',
              open ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
            )}>
              <span className={cn('inline-block w-1.5 h-1.5 rounded-full shrink-0 bg-linear-to-br', c.accent)} />
              <p className="text-[10px] font-semibold text-muted-foreground leading-none">
                {open ? 'Klik untuk tutup' : 'Klik untuk detail'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Anchored popup portal */}
      {open && detail && (
        <KPIDetailPopup
          label={label} value={value} unit={unit}
          icon={icon} color={color} trend={trend} trendLabel={trendLabel}
          detail={detail}
          anchorRef={cardRef}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
