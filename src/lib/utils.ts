import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import dayjs from 'dayjs'
import 'dayjs/locale/id'

dayjs.locale('id')

// ── Tailwind class merger ────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ── Number formatters ────────────────────────────────────────
export const fmtNumber = (n: number, decimals = 0) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: decimals }).format(n)

export const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export const fmtCurrencyShort = (n: number): string => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} M`
  if (n >= 1_000_000)     return `${(n / 1_000_000).toFixed(1)} jt`
  if (n >= 1_000)         return `${(n / 1_000).toFixed(1)} rb`
  return String(n)
}

export const fmtTon = (n: number) => `${fmtNumber(n, 1)} ton`
export const fmtPercent = (n: number) => `${n.toFixed(1)}%`
export const fmtHa = (n: number) => `${fmtNumber(n)} ha`

// ── Date formatters ──────────────────────────────────────────
export const fmtDate = (d: string | Date) => dayjs(d).format('DD MMM YYYY')
export const fmtDateTime = (d: string | Date) => dayjs(d).format('DD MMM YYYY HH:mm')
export const fmtTime = (d: string | Date) => dayjs(d).format('HH:mm')
export const fmtDateShort = (d: string | Date) => dayjs(d).format('DD/MM')
export const fmtMonthYear = (d: string | Date) => dayjs(d).format('MMM YYYY')

// ── Trend helpers ────────────────────────────────────────────
export const trendColor = (val: number | string) => {
  const n = Number(val)
  if (n > 0)  return 'text-brand-green-2'
  if (n < 0)  return 'text-brand-red-2'
  return 'text-text-3'
}

export const trendIcon = (val: number | string) => {
  const n = Number(val)
  if (n > 0)  return '▲'
  if (n < 0)  return '▼'
  return '–'
}

// ── Misc ─────────────────────────────────────────────────────
export const severityColor = (s: string) => ({
  CRITICAL: 'text-brand-red-2',
  WARNING:  'text-brand-amber-2',
  INFO:     'text-brand-blue',
}[s] ?? 'text-text-3')

export const severityBg = (s: string) => ({
  CRITICAL: 'bg-brand-red/10 border-brand-red/20 text-brand-red-2',
  WARNING:  'bg-brand-amber/10 border-brand-amber/20 text-brand-amber-2',
  INFO:     'bg-brand-blue/10 border-brand-blue/20 text-brand-blue',
}[s] ?? 'bg-border/30 text-text-3')

export const sourceTypeBadge = (s: string) => ({
  INTERNAL: 'bg-brand-green-2/10 border-brand-green-2/20 text-brand-green-2',
  PLASMA:   'bg-brand-amber/10 border-brand-amber/20 text-brand-amber-2',
  EXTERNAL: 'bg-border/30 text-text-3',
}[s] ?? 'bg-border/30 text-text-3')

/** Date range preset helpers */
export const getDateRange = (preset: '7d' | '30d' | '3m' | '6m' | '1y') => {
  const end   = dayjs().format('YYYY-MM-DD')
  const daysMap = { '7d': 7, '30d': 30, '3m': 90, '6m': 180, '1y': 365 }
  const start = dayjs().subtract(daysMap[preset], 'day').format('YYYY-MM-DD')
  return { start, end }
}
