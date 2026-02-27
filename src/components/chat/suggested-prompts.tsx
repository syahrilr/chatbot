'use client'

import { BarChart3, AlertTriangle, DollarSign, Wheat, Bell, Truck, Users, TrendingUp, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void
  isLoading: boolean
}

const SUGGESTIONS = [
  { text: 'Ringkasan Eksekutif & Risiko', desc: 'Dashboard performa & mitigasi bulan ini', icon: BarChart3, color: '#16a34a', light: '#f0fdf4', dark: '#052e16' },
  { text: 'Analisis Biaya Pupuk vs Ops',  desc: 'Audit efisiensi budget kebun per region', icon: DollarSign, color: '#2563eb', light: '#eff6ff', dark: '#1e3a8a' },
  { text: 'Performa Panen Region Riau',   desc: 'Yield, tonase, dan kualitas TBS',         icon: Wheat, color: '#b45309', light: '#fffbeb', dark: '#451a03' },
  { text: 'Efisiensi Alat Berat & BBM',  desc: 'Utilisasi excavator & armada truk',       icon: Users, color: '#7c3aed', light: '#faf5ff', dark: '#2e1065' },
  { text: 'Risiko Operasional & Cuaca',  desc: 'Peringatan dini & deteksi anomali',       icon: AlertTriangle, color: '#dc2626', light: '#fff1f2', dark: '#450a0a' },
  { text: 'Analisis Logistik & Antrean', desc: 'Transportasi TBS & delay pabrik',         icon: Truck, color: '#0f766e', light: '#f0fdfa', dark: '#042f2e' },
  { text: 'Buat Alert: Produksi > 200T', desc: 'Atur threshold notifikasi otomatis',      icon: Bell, color: '#9333ea', light: '#fdf4ff', dark: '#3b0764' },
  { text: 'Cek Anomali Estate Riau',     desc: 'Deteksi pola tidak normal bulan ini',     icon: TrendingUp, color: '#b45309', light: '#fff7ed', dark: '#431407' },
]

export function SuggestedPrompts({ onSelect, isLoading }: SuggestedPromptsProps) {
  return (
    <div className="w-full max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.12em]">Quick Start</span>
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
                'group relative text-left p-4 rounded-xl border bg-card',
                'transition-all duration-200 ease-out',
                'hover:shadow-md hover:-translate-y-0.5 hover:border-border/80',
                'disabled:opacity-40 disabled:pointer-events-none',
                'animate-fade-up'
              )}
              style={{ animationDelay: `${i * 45}ms` }}
            >
              {/* Subtle color wash on hover — theme-aware via inline vars */}
              <div
                className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                style={{ background: `color-mix(in oklch, ${item.color} 6%, transparent)` }}
              />

              <div className="relative space-y-3">
                {/* Icon container */}
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{
                    background: `color-mix(in oklch, ${item.color} 12%, transparent)`,
                  }}
                >
                  <Icon className="w-4.5 h-4.5" style={{ color: item.color }} strokeWidth={2} />
                </div>

                {/* Text */}
                <div className="space-y-1">
                  <p className="text-[13px] font-semibold text-foreground leading-snug">{item.text}</p>
                  <p className="text-[11.5px] text-muted-foreground leading-snug">{item.desc}</p>
                </div>

                {/* Arrow — shows on hover */}
                <ArrowUpRight
                  className="absolute top-0 right-0 w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-all duration-200"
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
