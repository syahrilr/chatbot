'use client'

import { useState } from 'react'
import { useWeighbridgeToday } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DonutChart } from '@/components/dashboard/charts/bar-chart' // Import DonutChart
import { SourceTypeBadge, SkeletonCard } from '@/components/dashboard/badges'
import { fmtNumber, fmtTime } from '@/lib/utils'
import type { WeighbridgeTicket } from '@/types'
import { Truck, Calendar, Scale, Leaf, AlertCircle } from 'lucide-react'

export default function WeighbridgePage() {
  // 1. Inisialisasi Tanggal Lokal
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000
    const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 10)
    return localIso
  })

  // 2. Query Data
  const { data, isLoading } = useWeighbridgeToday(selectedDate)

  const tickets: WeighbridgeTicket[] = data?.data?.tickets ?? []
  const summary = data?.data?.summary

  // --- Data Processing untuk Chart ---

  // Group by Source Type & Calculate Percentages
  const bySource = tickets.reduce<Record<string, { count: number; totalKg: number }>>((acc, t) => {
    acc[t.sourceType] ??= { count: 0, totalKg: 0 }
    acc[t.sourceType].count++
    acc[t.sourceType].totalKg += Number(t.netWeightKg)
    return acc
  }, {})

  const totalKg = Object.values(bySource).reduce((s, x) => s + x.totalKg, 0) || 1

  const sourceChartData = ['INTERNAL', 'PLASMA', 'EXTERNAL'].map(source => {
    const d = bySource[source] ?? { count: 0, totalKg: 0 }
    return {
      name: source,
      value: d.totalKg, // Chart based on Weight
      color: source === 'INTERNAL' ? '#22c55e' : source === 'PLASMA' ? '#f59e0b' : '#64748b'
    }
  }).filter(d => d.value > 0) // Hide empty segments

  const avgUnripe = tickets.length > 0
    ? tickets.reduce((s, t) => s + Number(t.grading?.unripePercent ?? 0), 0) / tickets.length
    : 0

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

  // --- Render Helpers ---

  if (isLoading) {
    return (
      <div className="space-y-6 p-1 animate-pulse">
        <div className="grid grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="h-96 bg-slate-100 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-1 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border/40 pb-6 gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Data Timbangan (Weighbridge)
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring real-time truk masuk, tonase netto, dan kualitas grading TBS.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg shadow-sm cursor-pointer hover:border-emerald-400 transition-colors group">
            <Calendar className="w-4 h-4 text-emerald-600 group-hover:text-emerald-700" />
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="text-sm font-medium text-slate-700 bg-transparent outline-none border-none cursor-pointer w-32.5"
            />
          </label>
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          icon="🚛" label="Total Truk Masuk" color="green"
          value={fmtNumber(summary?.totalVehicles ?? 0)} unit="kendaraan"
        />
        <KPICard
          icon="⚖️" label="Total Net Weight" color="amber"
          value={`${fmtNumber(summary?.totalNetWeightTon ?? 0, 1)}`} unit="ton TBS diterima"
        />
        <KPICard
          icon="🌿" label="Kontribusi Internal" color="blue"
          value={`${((bySource.INTERNAL?.totalKg ?? 0) / (totalKg) * 100).toFixed(0)}%`}
          unit="dari total tonase"
        />
        <KPICard
          icon="📋" label="Avg Unripe (Mentah)"
          color={avgUnripe > 5 ? 'red' : 'green'}
          value={`${avgUnripe.toFixed(2)}%`}
          unit="limit maks 5%"
        />
      </div>

      {/* ── Main Content Grid ──────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Col: Ticket Table (Lebih Lebar) */}
        <div className="lg:col-span-2 flex flex-col h-full">
          <ChartCard
            title={`Log Penerimaan: ${new Date(selectedDate).toLocaleDateString('id-ID', { dateStyle: 'long' })}`}
            subtitle="Daftar tiket masuk hari ini"
            badge={`${tickets.length} Tiket`}
            badgeVariant="blue"
            className="flex-1 overflow-hidden"
          >
            <div className="mt-4 -mx-6 -mb-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                    <tr>
                      <th className="px-6 py-3">Tiket & Waktu</th>
                      <th className="px-6 py-3">Sumber</th>
                      <th className="px-6 py-3 text-right">Netto (Kg)</th>
                      <th className="px-6 py-3 text-center">Unripe</th>
                      <th className="px-6 py-3 text-center">Dirt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {tickets.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/60 transition-colors group">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                              <Truck className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-mono text-xs font-medium text-slate-700">{t.ticketNo}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{fmtTime(t.entryTime)} • {t.mill.code}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">
                          <SourceTypeBadge sourceType={t.sourceType} />
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-700">
                          {fmtNumber(Number(t.netWeightKg))}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <StatusPill
                            value={Number(t.grading?.unripePercent ?? 0)}
                            limit={5}
                            suffix="%"
                          />
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <StatusPill
                            value={Number(t.grading?.dirtPercent ?? 0)}
                            limit={2.5}
                            suffix="%"
                            inverse={false}
                          />
                        </td>
                      </tr>
                    ))}
                    {tickets.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-16 text-center">
                          <div className="flex flex-col items-center justify-center text-slate-400">
                            <Scale className="w-10 h-10 mb-3 opacity-20" />
                            <span className="text-sm font-medium">Tidak ada data tiket untuk tanggal ini</span>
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

        {/* Right Col: Breakdown & Summary (Lebih Sempit) */}
        <div className="space-y-6">

          {/* Source Breakdown Chart */}
          <ChartCard title="Komposisi Sumber Buah" subtitle="Berdasarkan tonase berat bersih">
            <div className="flex flex-col items-center justify-center py-4">
              {sourceChartData.length > 0 ? (
                <div className="h-50 w-full relative">
                  <DonutChart
                    data={sourceChartData}
                    height={200}
                    innerLabel={`${(totalKg / 1000).toFixed(0)}t`}
                    innerSub="Total"
                  />
                </div>
              ) : (
                <div className="h-45 flex items-center justify-center text-slate-400 text-xs italic">
                  Belum ada data visual
                </div>
              )}

              {/* Custom Legend */}
              <div className="w-full mt-6 space-y-3">
                {['INTERNAL', 'PLASMA', 'EXTERNAL'].map(source => {
                  const d = bySource[source] ?? { count: 0, totalKg: 0 }
                  const pct = totalKg > 0 ? (d.totalKg / totalKg) * 100 : 0
                  const color = source === 'INTERNAL' ? 'bg-emerald-500' : source === 'PLASMA' ? 'bg-amber-500' : 'bg-slate-500'

                  return (
                    <div key={source} className="flex items-center justify-between text-sm group">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                        <span className="text-slate-600 font-medium text-xs">{source}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400 font-mono group-hover:text-slate-600 transition-colors">
                          {d.count} Truk
                        </span>
                        <span className="font-mono font-bold text-slate-700 w-12 text-right">
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </ChartCard>

          {/* Alert Summary Box */}
          <div className="bg-red-50/50 border border-red-100 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-red-700">Peringatan Kualitas</h4>
                <p className="text-xs text-red-600/80 mt-1 leading-relaxed">
                  Terdapat <b>{tickets.filter(t => Number(t.grading?.unripePercent) > 5).length}</b> pengiriman dengan persentase buah mentah (Unripe) melebihi batas toleransi 5%.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

// Helper Component untuk Status Pill
function StatusPill({ value, limit, suffix, inverse = false }: { value: number, limit: number, suffix: string, inverse?: boolean }) {
  const isBad = value > limit
  // Jika inverse true (misal: Rendemen), maka nilai tinggi itu bagus.
  // Jika inverse false (default, misal: Unripe/Dirt), nilai tinggi itu buruk.
  const colorClass = inverse
    ? (isBad ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100')
    : (isBad ? 'bg-red-50 text-red-700 border-red-100' : 'bg-slate-50 text-slate-600 border-slate-200')

  return (
    <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${colorClass}`}>
      {value.toFixed(1)}{suffix}
    </span>
  )
}
