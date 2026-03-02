'use client'

import {
  BarChart3, AlertTriangle, DollarSign, Wheat,
  Bell, Truck, Users, TrendingUp, ArrowUpRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void
  isLoading: boolean
}

const SUGGESTIONS = [
  {
    text: 'Ringkasan Eksekutif & Risiko',
    desc: 'Dashboard performa & mitigasi bulan ini',
    icon: BarChart3,
    color: '#10b981',    // emerald
    bg:   'rgba(16,185,129,0.08)',
  },
  {
    text: 'Analisis Biaya Pupuk vs Ops Februari 2026',
    desc: 'Audit efisiensi budget kebun per region',
    icon: DollarSign,
    color: '#3b82f6',   // blue
    bg:   'rgba(59,130,246,0.08)',
  },
  {
    text: 'Performa Panen Region Riau',
    desc: 'Yield, tonase, dan kualitas TBS',
    icon: Wheat,
    color: '#f59e0b',   // amber
    bg:   'rgba(245,158,11,0.08)',
  },
  {
    text: 'Efisiensi Alat Berat & BBM Estate Riau 7 hari terakhir',
    desc: 'Utilisasi excavator & armada truk',
    icon: Users,
    color: '#8b5cf6',   // violet
    bg:   'rgba(139,92,246,0.08)',
  },
  {
    text: 'Risiko Operasional & Cuaca',
    desc: 'Peringatan dini & deteksi anomali',
    icon: AlertTriangle,
    color: '#ef4444',   // red
    bg:   'rgba(239,68,68,0.08)',
  },
  {
    text: 'Analisis Logistik & Antrean region Riau',
    desc: 'Transportasi TBS & delay pabrik',
    icon: Truck,
    color: '#14b8a6',   // teal
    bg:   'rgba(20,184,166,0.08)',
  },
  {
    text: 'Alert: OER Kritis (< 20%)',
    desc: 'Atur threshold notifikasi otomatis',
    icon: Bell,
    color: '#a855f7',   // purple
    bg:   'rgba(168,85,247,0.08)',
  },
  {
    text: 'Cek Anomali Estate Riau',
    desc: 'Deteksi pola tidak normal bulan ini',
    icon: TrendingUp,
    color: '#f97316',   // orange
    bg:   'rgba(249,115,22,0.08)',
  },
]

export function SuggestedPrompts({ onSelect, isLoading }: SuggestedPromptsProps) {
  return (
    <div className="w-full max-w-4xl">

      {/* Section label */}
      <div className="flex items-center gap-3 mb-5">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[10.5px] font-extrabold text-muted-foreground/50 uppercase tracking-[0.14em]">
          Quick Start
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {SUGGESTIONS.map((item, i) => {
          const Icon = item.icon
          return (
            <button
              key={i}
              onClick={() => onSelect(item.text)}
              disabled={isLoading}
              className={cn(
                'group relative text-left p-4 rounded-2xl border border-border bg-card',
                'transition-all duration-200 ease-out',
                'hover:shadow-lg hover:-translate-y-0.5',
                'disabled:opacity-40 disabled:pointer-events-none',
                'animate-fade-up overflow-hidden',
              )}
              style={{ animationDelay: `${i * 40}ms` }}
            >
              {/* Color wash on hover */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                style={{ background: item.bg }}
              />

              {/* Subtle border glow on hover */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none ring-1"
              />

              <div className="relative space-y-3">
                {/* Icon */}
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                  style={{ background: item.bg }}
                >
                  <Icon className="w-4 h-4" style={{ color: item.color }} strokeWidth={2} />
                </div>

                {/* Text */}
                <div className="space-y-1 pr-4">
                  <p className="text-[13px] font-semibold text-foreground leading-snug">{item.text}</p>
                  <p className="text-[11.5px] text-muted-foreground leading-snug">{item.desc}</p>
                </div>

                {/* Arrow */}
                <ArrowUpRight
                  className="absolute top-0 right-0 w-3.5 h-3.5 opacity-0 group-hover:opacity-70 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  style={{ color: item.color }}
                  strokeWidth={2.5}
                />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
