'use client'

import { useState } from 'react'
import { useWeighbridgeToday } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DonutChart } from '@/components/dashboard/charts/bar-chart'
import { SkeletonCard } from '@/components/dashboard/badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { fmtNumber, fmtTime, cn } from '@/lib/utils'
import type { WeighbridgeTicket } from '@/types'
import { Truck, CalendarIcon, Scale, AlertCircle } from 'lucide-react'

const SOURCE_COLORS: Record<string, string> = {
  INTERNAL: '#10b981',
  PLASMA:   '#f59e0b',
  EXTERNAL: '#64748b',
}
const SOURCE_DOT: Record<string, string> = {
  INTERNAL: 'bg-emerald-500',
  PLASMA:   'bg-amber-500',
  EXTERNAL: 'bg-slate-500',
}
const SOURCE_BADGE: Record<string, string> = {
  INTERNAL: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  PLASMA:   'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  EXTERNAL: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
}

export default function WeighbridgePage() {
  const [date, setDate] = useState<Date>(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d
  })
  const selectedDate = format(date, 'yyyy-MM-dd')

  const { data, isLoading } = useWeighbridgeToday(selectedDate)
  const tickets: WeighbridgeTicket[] = data?.data?.tickets ?? []
  const summary = data?.data?.summary

  const bySource = tickets.reduce<Record<string, { count: number; totalKg: number }>>((acc, t) => {
    acc[t.sourceType] ??= { count: 0, totalKg: 0 }
    acc[t.sourceType].count++
    acc[t.sourceType].totalKg += Number(t.netWeightKg)
    return acc
  }, {})

  const totalKg = Object.values(bySource).reduce((s, x) => s + x.totalKg, 0) || 1

  const sourceChart = ['INTERNAL','PLASMA','EXTERNAL']
    .map(s => ({ name: s, value: bySource[s]?.totalKg ?? 0, color: SOURCE_COLORS[s] }))
    .filter(d => d.value > 0)

  const avgUnripe = tickets.length > 0
    ? tickets.reduce((s, t) => s + Number(t.grading?.unripePercent ?? 0), 0) / tickets.length
    : 0

  const badUnripeCount = tickets.filter(t => Number(t.grading?.unripePercent) > 5).length
  const dateLabel = format(date, 'dd MMMM yyyy', { locale: idLocale })

  if (isLoading) return (
    <div className="space-y-6 p-1">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-96 bg-muted rounded-xl animate-pulse" />
    </div>
  )

  return (
    <div className="space-y-6 p-1 animate-fade-in text-foreground">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border pb-6 gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">Data Timbangan (Weighbridge)</h2>
          <p className="text-muted-foreground text-sm mt-2">Monitoring truk masuk, tonase netto, dan kualitas grading TBS.</p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2 h-9 px-3 text-sm font-medium">
              <CalendarIcon className="w-4 h-4 text-primary shrink-0" />
              {format(date, 'dd MMM yyyy', { locale: idLocale })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="single" selected={date} onSelect={d => d && setDate(d)} locale={idLocale} initialFocus />
          </PopoverContent>
        </Popover>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard icon="🚛" label="Total Truk Masuk"    color="green"
          value={fmtNumber(summary?.totalVehicles ?? 0)} unit="kendaraan"
          detail={{
            description: 'Total kendaraan (truk) yang masuk ke timbangan PKS pada tanggal ini.',
            rows: [
              { label: 'Total Truk',       value: fmtNumber(summary?.totalVehicles ?? 0), accent: 'green' },
              { label: 'Sumber Internal',  value: fmtNumber(bySource.INTERNAL?.count ?? 0) },
              { label: 'Sumber Eksternal', value: fmtNumber(bySource.EXTERNAL?.count ?? 0) },
            ],
            note: 'Setiap truk dibuatkan ticket timbang saat masuk dan keluar PKS.',
          }}
        />
        <KPICard icon="⚖️" label="Total Net Weight"    color="amber"
          value={fmtNumber(summary?.totalNetWeightTon ?? 0, 1)} unit="ton TBS diterima"
          detail={{
            description: 'Total berat bersih TBS yang diterima PKS setelah dikurangi berat kendaraan.',
            rows: [
              { label: 'Total Net Weight', value: `${fmtNumber(summary?.totalNetWeightTon ?? 0, 1)} ton`, accent: 'amber' },
              { label: 'Avg/Truk',         value: summary?.totalVehicles ? `${((summary.totalNetWeightTon ?? 0) / summary.totalVehicles).toFixed(1)} ton` : '—' },
              { label: 'Internal (ton)',   value: fmtNumber(Number(bySource.INTERNAL?.totalKg ?? 0) / 1000, 1) },
              { label: 'Eksternal (ton)',  value: fmtNumber(Number(bySource.EXTERNAL?.totalKg ?? 0) / 1000, 1) },
            ],
            note: 'Net weight = gross weight – tare weight (berat kosong kendaraan).',
          }}
        />
        <KPICard icon="🌿" label="Kontribusi Internal" color="blue"
          value={`${((bySource.INTERNAL?.totalKg ?? 0) / totalKg * 100).toFixed(0)}%`} unit="dari total tonase"
          detail={{
            description: 'Proporsi TBS yang berasal dari estate internal (milik perusahaan) vs eksternal.',
            rows: [
              { label: 'Internal (%)',  value: `${((bySource.INTERNAL?.totalKg ?? 0) / totalKg * 100).toFixed(1)}%`, accent: 'blue' },
              { label: 'Eksternal (%)', value: `${((bySource.EXTERNAL?.totalKg ?? 0) / totalKg * 100).toFixed(1)}%` },
              { label: 'Internal (ton)', value: `${fmtNumber(Number(bySource.INTERNAL?.totalKg ?? 0) / 1000, 1)} ton` },
            ],
            note: 'Kontribusi internal yang tinggi menunjukkan kemandirian pasokan bahan baku.',
          }}
        />
        <KPICard icon="📋" label="Avg Unripe (Mentah)" color={avgUnripe > 5 ? 'red' : 'green'}
          value={`${avgUnripe.toFixed(2)}%`} unit="limit maks 5%"
          detail={{
            description: 'Rata-rata persentase buah mentah (unripe) yang ditemukan dalam kiriman TBS hari ini.',
            rows: [
              { label: 'Avg Unripe',       value: `${avgUnripe.toFixed(2)}%`, accent: avgUnripe > 5 ? 'red' : 'green' },
              { label: 'Status',           value: avgUnripe > 5 ? 'Di atas batas ⚠️' : 'Normal ✅', accent: avgUnripe > 5 ? 'red' : 'green' },
              { label: 'Kiriman Bermasalah', value: `${badUnripeCount} truk`, accent: badUnripeCount > 0 ? 'red' : 'green' },
            ],
            note: 'Buah mentah menurunkan rendemen OER. Batas maksimal industri adalah 5%.',
          }}
        />
      </div>

      {/* Quality alert */}
      {badUnripeCount > 0 && (
        <div className="flex items-start gap-3 p-4 bg-red-500/8 border border-red-500/20 rounded-xl">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">Peringatan Kualitas</p>
            <p className="text-xs text-red-500/80 mt-0.5">
              Terdapat <strong>{badUnripeCount}</strong> pengiriman dengan persentase buah mentah (Unripe) melebihi batas toleransi 5%.
            </p>
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Ticket table */}
        <div className="lg:col-span-2">
          <ChartCard title={`Log Penerimaan — ${dateLabel}`}
            subtitle="Daftar tiket masuk hari ini"
            badge={`${tickets.length} Tiket`} badgeVariant="blue" className="overflow-hidden">
            <div className="-mx-5 -mb-5 mt-2">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      {['Tiket & Waktu','Sumber','Netto (Kg)','Unripe','Dirt'].map((h, i) => (
                        <th key={i} className={`px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono
                          ${i === 2 ? 'text-right' : i >= 3 ? 'text-center' : ''}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {tickets.map(t => (
                      <tr key={t.id} className="hover:bg-muted/40 transition-colors group">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                              <Truck className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-mono text-xs font-semibold text-foreground">{t.ticketNo}</div>
                              <div className="text-[10px] text-muted-foreground mt-0.5">{fmtTime(t.entryTime)} · {t.mill.code}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="outline" className={cn('text-[10px] font-mono', SOURCE_BADGE[t.sourceType] ?? SOURCE_BADGE.EXTERNAL)}>
                            {t.sourceType}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-bold text-foreground">
                          {fmtNumber(Number(t.netWeightKg))}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <QualityPill value={Number(t.grading?.unripePercent ?? 0)} limit={5} />
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <QualityPill value={Number(t.grading?.dirtPercent ?? 0)} limit={2.5} />
                        </td>
                      </tr>
                    ))}
                    {tickets.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Scale className="w-8 h-8 opacity-20" />
                            <span className="text-sm italic">Tidak ada data tiket untuk tanggal ini</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </ChartCard>
        </div>

        {/* Source breakdown */}
        <div className="space-y-5">
          <ChartCard title="Komposisi Sumber Buah" subtitle="Berdasarkan tonase berat bersih">
            <div className="flex flex-col items-center py-2">
              {sourceChart.length > 0
                ? <DonutChart data={sourceChart} height={200}
                    innerLabel={`${(totalKg / 1000).toFixed(0)}t`} innerSub="Total" />
                : <div className="h-48 flex items-center justify-center text-muted-foreground text-xs italic">Belum ada data</div>}

              <div className="w-full mt-4 space-y-3">
                {['INTERNAL','PLASMA','EXTERNAL'].map(src => {
                  const d   = bySource[src] ?? { count: 0, totalKg: 0 }
                  const pct = totalKg > 0 ? (d.totalKg / totalKg) * 100 : 0
                  return (
                    <div key={src} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${SOURCE_DOT[src]}`} />
                        <span className="text-xs text-muted-foreground font-medium">{src}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground/60 font-mono">{d.count} Truk</span>
                        <span className="font-mono font-bold text-foreground w-10 text-right">{pct.toFixed(0)}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  )
}

function QualityPill({ value, limit }: { value: number; limit: number }) {
  const isBad = value > limit
  return (
    <span className={cn(
      'inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-semibold border',
      isBad
        ? 'bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400'
        : 'bg-muted text-muted-foreground border-border'
    )}>
      {value.toFixed(1)}%
    </span>
  )
}
