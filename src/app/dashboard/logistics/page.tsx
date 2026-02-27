'use client'

import { useState } from 'react'
import { useLogisticsSummary, useLogisticsTrips, useBottlenecks } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { Badge, SkeletonCard } from '@/components/dashboard/badges'
import { BarChart, DonutChart } from '@/components/dashboard/charts/bar-chart'
import { fmtNumber, fmtCurrencyShort, fmtDateTime } from '@/lib/utils'
import type { TransportTrip } from '@/types'
import { Calendar, Truck, AlertOctagon, DollarSign, Timer, MapPin } from 'lucide-react'

const STATUS_COLOR: Record<string, 'green' | 'amber' | 'red' | 'gray' | 'blue'> = {
  COMPLETED: 'green',
  ON_ROUTE: 'blue',
  LOADING: 'amber',
  BREAKDOWN: 'red',
  PENDING: 'gray'
}

const STATUS_HEX: Record<string, string> = {
  COMPLETED: '#22c55e', // green-500
  ON_ROUTE: '#3b82f6',  // blue-500
  LOADING: '#f59e0b',   // amber-500
  BREAKDOWN: '#ef4444', // red-500
  PENDING: '#cbd5e1',   // slate-300
}

export default function LogisticsPage() {
  // 1. Inisialisasi Tanggal Lokal
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000
    const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 10)
    return localIso
  })

  // 2. Query Data dengan Filter Tanggal
  const { data: summaryData, isLoading } = useLogisticsSummary({ startDate: selectedDate, endDate: selectedDate })
  const { data: tripsData } = useLogisticsTrips({ startDate: selectedDate, endDate: selectedDate, limit: 100 })
  const { data: bnData }    = useBottlenecks({ startDate: selectedDate, endDate: selectedDate })

  const summary = summaryData?.data
  const trips: TransportTrip[] = tripsData?.data ?? []
  const bottlenecks: any[] = bnData?.data ?? []
  const byStatus = summary?.trips?.byStatus ?? []

  // --- Chart Data Preparation ---

  // 1. Status Donut Chart
  const statusChartData = byStatus.map((s: any) => ({
    name: s.status,
    value: s._count,
    color: STATUS_HEX[s.status] || '#94a3b8'
  }))

  const totalTrips = statusChartData.reduce((acc: number, curr: any) => acc + curr.value, 0)

  // 2. Bottleneck Bar Chart
  const bnChartData = bottlenecks.slice(0, 8).map((b) => ({
    name:  b.location.slice(0, 15),
    delay: b._sum.delayMinutes,
    count: b._count,
  }))

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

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
            Logistik & Transportasi
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring armada, efisiensi rute, dan log pengiriman TBS.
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
          icon="🚛" label="Total Trip" color="green"
          value={fmtNumber(summary?.trips?.total ?? 0)} unit="trip hari ini"
        />
        <KPICard
          icon="⚖️" label="Total Kargo" color="amber"
          value={fmtNumber(summary?.trips?.totalCargoTon ?? 0, 0)} unit="ton terangkut"
        />
        <KPICard
          icon="⛽" label="Konsumsi BBM" color="blue"
          value={fmtNumber(summary?.trips?.totalFuelLiter ?? 0)} unit="liter"
        />
        <KPICard
          icon="🚨" label="Kejadian Bottleneck" color="red"
          value={fmtNumber(summary?.bottlenecks?.total ?? 0)} unit="insiden delay"
        />
      </div>

      {/* ── Charts Grid ────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: Trip Status Distribution */}
        <ChartCard
          title="Status Distribusi Trip"
          subtitle="Proporsi status perjalanan armada"
        >
          <div className="flex flex-col h-full">
            <div className="h-50 w-full relative my-2">
              {statusChartData.length > 0 ? (
                <DonutChart
                  data={statusChartData}
                  height={200}
                  innerLabel={fmtNumber(totalTrips)}
                  innerSub="Trip"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs italic">
                  Belum ada data trip
                </div>
              )}
            </div>

            {/* Custom Legend for Donut */}
            <div className="grid grid-cols-2 gap-2 mt-auto pt-4 border-t border-slate-100">
              {statusChartData.map((item: any) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-600 font-medium">{item.name}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-700">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Right: Bottleneck Analysis & Metrics */}
        <div className="lg:col-span-2 space-y-5">
          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold uppercase tracking-wider">Total Biaya Ops</span>
              </div>
              <div className="text-xl font-display font-bold text-slate-800">
                {fmtCurrencyShort(summary?.trips?.totalCost ?? 0)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <Timer className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-bold uppercase tracking-wider">Avg Durasi Trip</span>
              </div>
              <div className="text-xl font-display font-bold text-slate-800">
                {fmtNumber(summary?.trips?.avgDurationMinutes ?? 0, 0)} <span className="text-sm font-normal text-slate-500">mnt</span>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <AlertOctagon className="w-4 h-4 text-red-500" />
                <span className="text-xs font-bold uppercase tracking-wider">Avg Waktu Delay</span>
              </div>
              <div className="text-xl font-display font-bold text-red-600">
                {fmtNumber(summary?.bottlenecks?.avgDelayMinutes ?? 0, 0)} <span className="text-sm font-normal text-red-400">mnt</span>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <ChartCard
            title="Lokasi Bottleneck Teratas"
            subtitle="Lokasi dengan akumulasi waktu tunggu tertinggi"
            className="h-60"
          >
            <div className="pt-2 h-full">
              {bnChartData.length > 0 ? (
                <BarChart
                  data={bnChartData}
                  xKey="name"
                  height={180}
                  bars={[{ key: 'delay', label: 'Delay (mnt)', color: '#ef4444' }]}
                />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs italic">
                  Tidak ada data bottleneck
                </div>
              )}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* ── Trips Table ────────────────────────────────────── */}
      <ChartCard
        title={`Log Perjalanan: ${new Date(selectedDate).toLocaleDateString('id-ID', { dateStyle: 'full' })}`}
        subtitle="Daftar perjalanan armada terbaru"
        badge={`${trips.length} Trip`}
        badgeVariant="blue"
        className="overflow-hidden"
      >
        <div className="mt-2 -mx-6 -mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                <tr>
                  <th className="px-6 py-4">Armada</th>
                  <th className="px-6 py-4">Waktu</th>
                  <th className="px-6 py-4">Rute (Asal → Tujuan)</th>
                  <th className="px-6 py-4 text-right">Muatan (Ton)</th>
                  <th className="px-6 py-4 text-right">Durasi</th>
                  <th className="px-6 py-4 text-right">Biaya</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {trips.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500">
                          <Truck className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-700 font-mono">{t.vehicle.plateNo}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs font-mono">
                      {fmtDateTime(t.date)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-700 text-xs">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span className="font-medium">{t.estate?.name ?? '—'}</span>
                        </div>
                        <span className="text-slate-300">➝</span>
                        <span className="font-medium">{t.mill?.name ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-700">
                      {t.cargoWeightTon?.toFixed(1) ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-600">
                      {t.durationMinutes ? `${t.durationMinutes}m` : '—'}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-600 text-xs">
                      {fmtCurrencyShort(t.transportCost)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge
                        color={STATUS_COLOR[t.status ?? ''] ?? 'gray'}
                        dot
                      >
                        {t.status ?? 'Unknown'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {trips.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">
                      Tidak ada data trip pada tanggal {new Date(selectedDate).toLocaleDateString('id-ID')}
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
