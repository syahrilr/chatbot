'use client'

import { useState } from 'react'
import {
  useDashboardOverview,
  useKpiTrend,
  useEstateRanking
} from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { BarChart } from '@/components/dashboard/charts/bar-chart'
import { fmtNumber, fmtCurrencyShort, fmtMonthYear } from '@/lib/utils'
import { Calendar, AlertTriangle, Truck, Zap, Activity, ChevronLeft, ChevronRight } from 'lucide-react'

export default function Dashboard() {
  // 1. State Fokus ke Bulan & Tahun (Default: Bulan Berjalan)
  const [currentDate, setCurrentDate] = useState(new Date())

  // Helper untuk mendapatkan start & end date bulan terpilih
  const selectedYear = currentDate.getFullYear()
  const selectedMonth = currentDate.getMonth() + 1

  const startOfMonth = new Date(selectedYear, selectedMonth - 1, 1).toISOString().slice(0, 10)
  const endOfMonth = new Date(selectedYear, selectedMonth, 0).toISOString().slice(0, 10)

  // 2. Query Data berdasarkan Range Bulanan
  const { data: overviewData, isLoading: loadingOverview } = useDashboardOverview({
    startDate: startOfMonth,
    endDate: endOfMonth
  })

  const { data: rankingData } = useEstateRanking({
    startDate: startOfMonth,
    endDate: endOfMonth
  })

  const { data: trendData } = useKpiTrend(6)

  const overview  = overviewData?.data
  const kpiItems  = trendData?.data ?? []
  const ranking   = rankingData?.data ?? []
  const t         = overview?.trend

  // --- Handlers ---
  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset))
    setCurrentDate(new Date(newDate))
  }

  // --- Chart Data ---
  const trendChartData = kpiItems.map((k: any) => ({
    label:  fmtMonthYear(k.date),
    cpo:    Number(k.totalCpoTon),
    rev:    Number(k.totalRevenue) / 1_000_000,
  }))

  const yieldData = ranking.slice(0, 5).map((e: any) => ({
    name:  (e.name as string).replace('Estate ', '').replace(' Estate', '').slice(0, 15),
    yield: Number(e.yieldTonHa),
  }))

  const monthLabel = currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  if (loadingOverview) {
    return (
      <div className="space-y-6 p-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* ── Header & Monthly Switcher ──────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border/40 pb-6 gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Executive Overview
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Kinerja operasional unit bisnis periode <b>{monthLabel}</b>.
          </p>
        </div>

        {/* [NEW] Monthly Selector yang lebih intuitif daripada input date harian */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
          <button
            onClick={() => changeMonth(-1)}
            className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 px-4 min-w-40 justify-center border-x border-slate-100">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-700">{monthLabel}</span>
          </div>

          <button
            onClick={() => changeMonth(1)}
            className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          icon="🌴" label="Produksi CPO" color="green"
          value={fmtNumber(Number(overview?.millProduction?.cpoProducedTon ?? 0), 0)}
          unit="ton bulan ini"
          trend={t?.cpo} trendLabel="vs bln lalu"
        />
        <KPICard
          icon="⚙️" label="Rata-rata OER" color="amber"
          value={`${Number(overview?.millProduction?.avgOerPercent ?? 0).toFixed(2)}%`}
          unit="rendemen"
          trend={t?.oer} trendLabel="vs bln lalu"
        />
        <KPICard
          icon="💵" label="Total Revenue" color="gold"
          value={fmtCurrencyShort(Number(overview?.kpi?.totalRevenue ?? 0))}
          unit="IDR"
          trend={t?.revenue} trendLabel="vs bln lalu"
        />
        <KPICard
          icon="📊" label="EBITDA Margin" color="blue"
          value={fmtCurrencyShort(Number(overview?.kpi?.ebitda ?? 0))}
          unit="IDR"
          trend={t?.ebitda} trendLabel="vs bln lalu"
        />
      </div>

      {/* ── Main Charts Section ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        <ChartCard
          title="Tren Performa Bisnis"
          subtitle="Data 6 bulan terakhir hingga saat ini"
          badge="Market Analysis"
          badgeVariant="blue"
          className="lg:col-span-2 h-95"
        >
          <div className="pt-4 h-75">
            {trendChartData.length > 0 ? (
              <LineChart
                data={trendChartData}
                xKey="label"
                height={280}
                yAxisRight
                lines={[
                  { key: 'cpo', label: 'CPO (ton)',       color: '#22c55e' },
                  { key: 'rev', label: 'Revenue (Jt IDR)', color: '#eab308', dashed: true, yAxisId: 'right' },
                ]}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                Data tren belum tersedia
              </div>
            )}
          </div>
        </ChartCard>

        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm h-full flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                Kesehatan Operasional
              </h3>
            </div>

            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between p-3 bg-red-50/50 rounded-lg border border-red-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-red-500 shadow-sm"><AlertTriangle className="w-4 h-4" /></div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase">System Alerts</div>
                    <div className="text-sm font-bold text-slate-700">Peringatan Aktif</div>
                  </div>
                </div>
                <span className="text-xl font-display font-bold text-red-600">{overview?.alerts?.activeCount ?? 0}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-50/50 rounded-lg border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-amber-500 shadow-sm"><Zap className="w-4 h-4" /></div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase">AI Insights</div>
                    <div className="text-sm font-bold text-slate-700">Anomali Data</div>
                  </div>
                </div>
                <span className="text-xl font-display font-bold text-amber-600">{overview?.outliers?.count ?? 0}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-500 shadow-sm"><Truck className="w-4 h-4" /></div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Supply Chain</div>
                    <div className="text-sm font-bold text-slate-700">Total Trip</div>
                  </div>
                </div>
                <span className="text-xl font-display font-bold text-blue-600">{fmtNumber(overview?.transport?.tripCount ?? 0)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ChartCard
        title={`Peringkat Yield Estate: ${monthLabel}`}
        subtitle="Estate dengan performa agronomi terbaik (Ton/Ha)"
        className="overflow-hidden"
      >
        <div className="mt-6 mb-2">
          {yieldData.length > 0 ? (
            <BarChart
              data={yieldData}
              xKey="name"
              height={260}
              bars={[{ key: 'yield', label: 'Yield (Ton/Ha)', color: '#10b981' }]}
              colorByValue="yield"
            />
          ) : (
            <div className="h-65 flex items-center justify-center text-slate-400 text-sm italic">
              Data ranking bulan {monthLabel} belum tersedia
            </div>
          )}
        </div>
      </ChartCard>
    </div>
  )
}
