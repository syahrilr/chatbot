'use client'

import { useState } from 'react'
import { useMillProductionSummary } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { MachineStatusDot, SkeletonCard, ProgressBar, Badge } from '@/components/dashboard/badges'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { BarChart } from '@/components/dashboard/charts/bar-chart'
import { fmtNumber, fmtPercent, fmtTon } from '@/lib/utils'
import type { MillProductionSummary } from '@/types'
import { Factory, Activity, Settings2, Calendar, AlertTriangle } from 'lucide-react'

export default function MillsPage() {
  // 1. Inisialisasi Tanggal dengan Waktu Lokal (Mengatasi selisih hari UTC)
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000
    const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 10)
    return localIso
  })

  // 2. Query Data API dengan filter tanggal
  const { data, isLoading } = useMillProductionSummary({
    startDate: selectedDate,
    endDate: selectedDate
  })

  const mills: MillProductionSummary[] = data?.data ?? []

  // 3. Agregasi Total (KPI Utama)
  const totals = mills.reduce((acc, m) => ({
    tbs:     acc.tbs     + Number(m.production.tbsProcessedTon),
    cpo:     acc.cpo     + Number(m.production.cpoProducedTon),
    kernel:  acc.kernel  + Number(m.production.kernelProducedTon),
    oer:     acc.oer     + Number(m.production.avgOerPercent),
    downHrs: acc.downHrs + Number(m.downtime.totalHours),
  }), { tbs: 0, cpo: 0, kernel: 0, oer: 0, downHrs: 0 })

  const avgOer = mills.length > 0 ? totals.oer / mills.length : 0

  // 4. Data untuk Chart (Comparison)
  const comparisonData = mills.map((m) => ({
    name: m.mill.code,
    cpo:  Number(m.production.cpoProducedTon),
    oer:  Number(m.production.avgOerPercent),
  }))

  // 5. Data untuk Trend Chart (Mock dinamis mundur 14 hari dari selectedDate)
  const trendData = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() - (13 - i))
    return {
      day:  d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      oer:  +(21 + Math.random() * 2.5).toFixed(2), // Mock value
      ffa:  +(3 + Math.random() * 2).toFixed(2),    // Mock value
    }
  })

  // 6. Mock Status Mesin (Idealnya dari API /api/mills/:id/machines)
  const MOCK_MACHINES = [
    { id: '1', name: 'Sterilizer #1', status: 'ACTIVE',      hasDown: false },
    { id: '2', name: 'Sterilizer #2', status: 'ACTIVE',      hasDown: false },
    { id: '3', name: 'Thresher #1',   status: 'MAINTENANCE', hasDown: true  },
    { id: '4', name: 'Press Station', status: 'ACTIVE',      hasDown: false },
    { id: '5', name: 'Clarifier',     status: 'ACTIVE',      hasDown: false },
    { id: '6', name: 'Boiler #2',     status: 'STANDBY',     hasDown: false },
  ]

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

  // --- RENDER ---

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
            Pabrik Kelapa Sawit (PKS)
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring real-time kinerja pengolahan, rendemen (OER), dan status mesin.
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
          icon="🏭" label="TBS Diolah" color="green"
          value={fmtTon(totals.tbs)} unit="ton hari ini"
        />
        <KPICard
          icon="🛢️" label="Produksi CPO" color="amber"
          value={fmtTon(totals.cpo)} unit="ton produced"
        />
        <KPICard
          icon="📐" label="Rata-rata OER" color="blue"
          value={fmtPercent(avgOer)} unit="rendemen harian"
        />
        <KPICard
          icon="⏱️" label="Total Downtime" color="red"
          value={`${fmtNumber(totals.downHrs, 1)} Jam`} unit="akumulasi stop"
        />
      </div>

      {/* ── Charts & Machine Status ────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Trend Chart */}
        <ChartCard
          title="Tren Kualitas Produksi"
          subtitle="Monitoring OER (%) dan FFA (%) 14 hari terakhir"
          badge="Kualitas Stabil"
          badgeVariant="green"
          className="lg:col-span-2"
        >
          <div className="pt-4 h-70">
            <LineChart
              data={trendData}
              xKey="day"
              yAxisRight
              height={260}
              lines={[
                { key: 'oer', label: 'OER (%)', color: '#f59e0b', yAxisId: 'left'  }, // Amber
                { key: 'ffa', label: 'FFA (%)', color: '#ef4444', yAxisId: 'right' }, // Red
              ]}
            />
          </div>
        </ChartCard>

        {/* Machine Status Panel */}
        <div className="flex flex-col bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-full">
          <div className="px-6 py-5 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-800">Status Mesin Utama</h3>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="space-y-3">
              {MOCK_MACHINES.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    m.hasDown ? 'bg-red-50/50 border-red-100' :
                    m.status === 'STANDBY' ? 'bg-slate-50 border-slate-100' :
                    'bg-white border-slate-100 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Settings2 className={`w-5 h-5 ${m.hasDown ? 'text-red-500' : 'text-slate-400'}`} />
                      <div className="absolute -top-1 -right-1">
                        <MachineStatusDot status={m.status} hasActiveDowntime={m.hasDown} />
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-700">{m.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                        {m.hasDown ? 'CRITICAL DOWN' : m.status}
                      </div>
                    </div>
                  </div>
                  {m.hasDown && (
                    <Badge color="red" dot>Repair</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Mill Comparison ────────────────────────────────── */}
      {comparisonData.length > 0 && (
        <ChartCard title="Perbandingan Output CPO per PKS" subtitle={`Produksi pada ${new Date(selectedDate).toLocaleDateString('id-ID')}`}>
          <div className="pt-4 h-62.5">
            <BarChart
              data={comparisonData}
              xKey="name"
              height={230}
              bars={[{ key: 'cpo', label: 'CPO (ton)', color: '#10b981' }]} // Emerald-500
            />
          </div>
        </ChartCard>
      )}

      {/* ── Detailed Mill Cards ────────────────────────────── */}
      {mills.length > 0 ? (
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-slate-400" />
            Detail Unit PKS
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mills.map((m) => (
              <div
                key={m.mill.id}
                className="group bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-emerald-200 transition-all duration-300"
              >
                {/* Mill Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg group-hover:text-emerald-700 transition-colors">
                      {m.mill.name}
                    </h4>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs font-mono rounded border border-slate-200">
                      {m.mill.code}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-display font-bold text-emerald-600">
                      {fmtPercent(Number(m.production.avgOerPercent))}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">
                      OER Hari Ini
                    </div>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-2 mb-5">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Input TBS</div>
                    <div className="font-mono font-semibold text-slate-700 text-sm">{fmtNumber(Number(m.production.tbsProcessedTon), 0)}</div>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">CPO Out</div>
                    <div className="font-mono font-semibold text-slate-700 text-sm">{fmtNumber(Number(m.production.cpoProducedTon), 0)}</div>
                  </div>
                  <div className="p-2.5 bg-red-50/50 rounded-lg border border-red-100">
                    <div className="text-[10px] text-red-400 uppercase font-bold mb-1">Downtime</div>
                    <div className="font-mono font-bold text-red-600 text-sm">{Number(m.downtime.totalHours).toFixed(1)}h</div>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <ProgressBar
                    label="Kualitas (FFA)"
                    value={Number(m.production.avgFfaPercent)}
                    max={5}
                    unit="%"
                    variant={Number(m.production.avgFfaPercent) > 3.5 ? 'red' : 'green'}
                  />
                  <ProgressBar
                    label="Losses"
                    value={Number(m.production.avgLossesPercent ?? 1.5)}
                    max={2.5}
                    unit="%"
                    variant="amber"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
          <AlertTriangle className="w-10 h-10 text-slate-300 mb-3" />
          <p className="text-slate-500 font-medium">Tidak ada data produksi untuk tanggal ini.</p>
          <p className="text-xs text-slate-400 mt-1">Pastikan seed data sudah dijalankan atau pilih tanggal lain.</p>
        </div>
      )}
    </div>
  )
}
