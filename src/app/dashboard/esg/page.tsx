'use client'

import { useState } from 'react'
import { useEsgMetrics } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { Badge, SkeletonCard } from '@/components/dashboard/badges'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { fmtNumber, fmtMonthYear } from '@/lib/utils'
import type { EsgMetric } from '@/types'
import { Leaf, Droplets, AlertTriangle, CheckCircle2, Calendar } from 'lucide-react'

export default function EsgPage() {
  // 1. Inisialisasi Tanggal (Anchor Date)
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000
    const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 10)
    return localIso
  })

  // 2. Prepare Date Params (Logic: Rolling 12 Bulan ke belakang dari tanggal terpilih)
  // Ini penting agar chart "Tren" memiliki data historis, bukan hanya 1 titik data.
  const dateObj = new Date(selectedDate)

  // End Date: Akhir bulan terpilih
  const endDate = new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0).toISOString().slice(0, 10)

  // Start Date: 12 bulan sebelum End Date
  const startDateObj = new Date(dateObj.getFullYear(), dateObj.getMonth() - 11, 1)
  const startDate = startDateObj.toISOString().slice(0, 10)

  // 3. Query Data
  const { data, isLoading } = useEsgMetrics({
    startDate,
    endDate
  })

  const grouped: Record<string, EsgMetric[]> = data?.data ?? {}
  const raw: EsgMetric[] = data?.raw ?? []

  // --- Data Processing ---

  // RSPO Analysis
  const rspoMetrics = grouped['rspo_certified_pct'] ?? []
  // Ambil data terbaru (index 0 karena sorting desc di API)
  const latestRspoMetric = rspoMetrics[0]
  const latestRspoVal    = Number(latestRspoMetric?.value ?? 0)
  // Ambil data bulan lalu (index 1) untuk hitung tren
  const prevRspoVal      = Number(rspoMetrics[1]?.value ?? 0)
  const rspoTrendVal     = prevRspoVal > 0 ? ((latestRspoVal - prevRspoVal) / prevRspoVal) * 100 : 0

  // Water Level Analysis
  const waterMetrics = grouped['water_level_cm'] ?? []
  const latestWaterMetric = waterMetrics[0]
  const latestWaterVal    = Number(latestWaterMetric?.value ?? 0)

  // Risk Analysis (Hanya dari data bulan terpilih/terakhir untuk KPI)
  const currentMonthMetrics = raw.filter(m => m.date.startsWith(selectedDate.slice(0, 7)))
  const riskCounts = currentMonthMetrics.reduce<Record<string, number>>((acc, m) => {
    if (m.riskLevel) acc[m.riskLevel] = (acc[m.riskLevel] ?? 0) + 1
    return acc
  }, {})

  // Charts Data (Reverse agar urutan kronologis kiri-kanan)
  const rspoTrend = [...rspoMetrics].reverse().map((m) => ({
    label: fmtMonthYear(m.date),
    value: Number(m.value),
  }))

  const waterTrend = [...waterMetrics].reverse().map((m) => ({
    label: fmtMonthYear(m.date),
    value: Number(m.value),
  }))

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

  // Label Bulan Terpilih
  const monthLabel = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  if (isLoading) {
    return (
      <div className="space-y-6 p-1 animate-pulse">
        <div className="grid grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="h-64 bg-slate-100 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* ── Header & Filter ────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border/40 pb-6 gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            ESG & Sustainability
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring kepatuhan lingkungan, sosial, dan tata kelola periode <b>{monthLabel}</b>.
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
          icon="🌱"
          label="TBS Certified RSPO"
          color="green"
          value={`${latestRspoVal.toFixed(1)}%`}
          unit="dari total volume"
          trend={rspoTrendVal}
          trendLabel="vs bulan lalu"
        />
        <KPICard
          icon="💧"
          label="Avg Water Level"
          color={latestWaterVal < -40 ? 'red' : 'blue'}
          value={`${latestWaterVal.toFixed(0)} cm`}
          unit="target > -40cm (Gambut)"
        />
        <KPICard
          icon="⚠️"
          label="High Risk Metrics"
          color="red"
          value={fmtNumber(riskCounts['HIGH'] ?? 0)}
          unit={`insiden ${dateObj.toLocaleDateString('id-ID', { month: 'short' })}`}
        />
        <KPICard
          icon="✅"
          label="Compliant Metrics"
          color="green"
          value={fmtNumber(riskCounts['LOW'] ?? 0)}
          unit={`indikator aman`}
        />
      </div>

      {/* ── Charts Row ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* RSPO Trend Chart */}
        <ChartCard
          title="Tren Sertifikasi RSPO (12 Bulan)"
          subtitle="Persentase volume TBS bersertifikat"
          badge="Target: 100%"
          badgeVariant="green"
        >
          {rspoTrend.length > 0 ? (
            <div className="pt-4 h-70">
              <LineChart
                data={rspoTrend}
                xKey="label"
                lines={[{ key: 'value', label: 'RSPO Certified %', color: '#10b981' }]} // Emerald-500
                height={260}
              />
            </div>
          ) : (
            <div className="h-70 flex items-center justify-center text-slate-400 text-sm italic">
              Tidak ada data tren
            </div>
          )}
        </ChartCard>

        {/* Water Level Trend Chart */}
        <ChartCard
          title="Monitoring Tinggi Muka Air"
          subtitle="Rata-rata water level lahan gambut (cm)"
          badge="Kritis: < -40cm"
          badgeVariant="blue"
        >
          {waterTrend.length > 0 ? (
            <div className="pt-4 h-70">
              <LineChart
                data={waterTrend}
                xKey="label"
                lines={[{ key: 'value', label: 'Water Level (cm)', color: '#0ea5e9' }]} // Sky-500
                height={260}
              />
            </div>
          ) : (
            <div className="h-70 flex items-center justify-center text-slate-400 text-sm italic">
              Tidak ada data tren
            </div>
          )}
        </ChartCard>
      </div>

      {/* ── Detailed Table ─────────────────────────────────── */}
      <ChartCard
        title={`Laporan Detail Metrik ESG: ${monthLabel}`}
        subtitle="Log pengukuran indikator keberlanjutan terbaru"
        className="overflow-hidden"
      >
        <div className="mt-2 -mx-6 -mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                <tr>
                  <th className="px-6 py-4">Metrik Indikator</th>
                  <th className="px-6 py-4">Unit Bisnis (PKS)</th>
                  <th className="px-6 py-4 text-right">Nilai Aktual</th>
                  <th className="px-6 py-4">Satuan</th>
                  <th className="px-6 py-4 text-center">Tingkat Risiko</th>
                  <th className="px-6 py-4 text-right">Tanggal Catat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {raw.slice(0, 30).map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-slate-700">
                      <div className="flex items-center gap-2">
                        {m.riskLevel === 'HIGH' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-500"/>
                        ) : (
                          <Leaf className="w-3.5 h-3.5 text-slate-400"/>
                        )}
                        <span className="capitalize">{m.metric.replace(/_/g, ' ')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {m.mill?.name ?? '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono font-semibold text-slate-700">
                      {Number(m.value).toLocaleString('id-ID', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 text-xs">
                      {m.unit}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      <Badge
                        color={m.riskLevel === 'HIGH' ? 'red' : m.riskLevel === 'MEDIUM' ? 'amber' : 'green'}
                        dot
                      >
                        {m.riskLevel ?? 'UNKNOWN'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right text-slate-500 font-mono text-xs">
                      {fmtMonthYear(m.date)}
                    </td>
                  </tr>
                ))}

                {raw.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                      <div className="flex flex-col items-center gap-2">
                        <CheckCircle2 className="w-8 h-8 text-slate-200" />
                        <span>Belum ada data metrik ESG tercatat pada periode ini.</span>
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
  )
}
