'use client'

import {
  TrendingUp, TrendingDown, AlertCircle, Target,
  DollarSign, Wheat, Droplets, ThermometerSun, ArrowUpRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface InsightData {
  label: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  icon?: 'chart' | 'alert' | 'target' | 'dollar' | 'harvest' | 'water' | 'weather'
}

interface DataInsightsProps {
  title: string
  data: InsightData[]
  type?: 'dashboard' | 'regional' | 'risks' | 'financial' | 'agriculture'
}

const iconMap = {
  chart: TrendingUp, alert: AlertCircle, target: Target,
  dollar: DollarSign, harvest: Wheat, water: Droplets, weather: ThermometerSun,
}

const typeColors: Record<string, string> = {
  dashboard: '#2563eb', regional: '#7c3aed', risks: '#dc2626',
  financial: '#16a34a', agriculture: '#b45309',
}

export function DataInsights({ title, data, type = 'dashboard' }: DataInsightsProps) {
  const accent = typeColors[type] ?? typeColors.dashboard

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 rounded-full" style={{ background: accent }} />
          <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full text-muted-foreground bg-muted border border-border">
            {data.length} metric{data.length !== 1 ? 's' : ''}
          </span>
        </div>
        <button className="flex items-center gap-1 text-[12px] font-semibold text-muted-foreground hover:text-foreground transition-colors group">
          Detail
          <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      </div>

      {/* Metrics grid */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {data.map((item, i) => {
          const Icon = item.icon ? iconMap[item.icon] : TrendingUp
          const TrendIcon = item.trend === 'up' ? TrendingUp : TrendingDown
          const isUp = item.trend === 'up'

          return (
            <div
              key={i}
              className="group p-4 rounded-xl border border-border bg-card hover:bg-muted/40 hover:shadow-md transition-all duration-200"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider leading-tight flex-1 pr-2">
                  {item.label}
                </p>
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `color-mix(in oklch, ${accent} 10%, transparent)` }}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: accent }} strokeWidth={2} />
                </div>
              </div>

              <p className="text-[22px] font-bold text-foreground tracking-tight tabular-nums leading-none">
                {item.value}
              </p>

              {item.change && (
                <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-border">
                  <span className={cn(
                    'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold',
                    isUp
                      ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                      : 'bg-red-500/12 text-red-600 dark:text-red-400'
                  )}>
                    <TrendIcon className="w-2.5 h-2.5" strokeWidth={2.5} />
                    {item.change}
                  </span>
                  <span className="text-[10px] text-muted-foreground/60">vs prev</span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="px-5 py-2.5 border-t border-border bg-muted/20 flex items-center gap-2">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
        </span>
        <p className="text-[11px] font-medium text-muted-foreground">Live data · Real-time</p>
      </div>
    </div>
  )
}
