'use client'

import { useState } from 'react'
import { useBudgetVariance, useCostAllocation, useCommodityPrices } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { Badge, SkeletonCard } from '@/components/dashboard/badges'
import { BarChart, DonutChart } from '@/components/dashboard/charts/bar-chart'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { fmtCurrencyShort, fmtPercent, fmtMonthYear } from '@/lib/utils'
import type { BudgetVarianceItem, CostAllocation } from '@/types'
import { Calendar, TrendingUp, AlertCircle, PieChart, DollarSign } from 'lucide-react'

const COST_COLORS = ['#10b981', '#f59e0b', '#0ea5e9', '#eab308', '#64748b', '#ef4444']

export default function FinancePage() {
  // 1. Inisialisasi Tanggal Lokal
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000
    const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 10)
    return localIso
  })

  // 2. Prepare Date Params (Extract Month/Year & Range)
  const dateObj = new Date(selectedDate)
  const selectedYear = dateObj.getFullYear()
  const selectedMonth = dateObj.getMonth() + 1 // JS Month is 0-indexed

  // Hitung awal dan akhir bulan untuk filter Cost Allocation
  const startOfMonth = new Date(selectedYear, selectedMonth - 1, 1).toISOString().slice(0, 10)
  const endOfMonth = new Date(selectedYear, selectedMonth, 0).toISOString().slice(0, 10)

  // 3. Query Data
  // Budget berdasarkan Tahun & Bulan spesifik
  const { data: budgetData, isLoading: loadingBudget } = useBudgetVariance({
    year: selectedYear,
    month: selectedMonth
  })

  // Cost Allocation berdasarkan Range 1 Bulan penuh
  const { data: costData } = useCostAllocation({
    startDate: startOfMonth,
    endDate: endOfMonth
  })

  // Harga Komoditas (Trend tidak perlu filter bulan spesifik, tetap limit 12 bulan terakhir)
  const { data: priceData } = useCommodityPrices({ limit: 12 })

  const budgets: BudgetVarianceItem[] = budgetData?.data ?? []
  const costs: CostAllocation[]       = costData?.data ?? []
  const prices: any[]                 = priceData?.data ?? []

  // --- Aggregations ---
  const grandPlanned = budgets.reduce((s, b) => s + b.totalPlanned, 0)
  const grandActual  = budgets.reduce((s, b) => s + b.totalAmount, 0)
  const overallVar   = grandPlanned > 0 ? ((grandActual - grandPlanned) / grandPlanned * 100) : 0

  // Chart Data: Budget vs Actual
  const budgetChartData = budgets.map((b) => ({
    name:    b.estate.code,
    planned: b.totalPlanned / 1_000_000,
    actual:  b.totalAmount  / 1_000_000,
  }))

  // Chart Data: Cost Distribution
  const costDonutData = costs.slice(0, 6).map((c, i) => ({
    name:  c.costType,
    value: c.sharePercent,
    color: COST_COLORS[i] ?? '#64748b',
  }))

  // Chart Data: Price Trend
  const priceTrend = prices.slice(0, 12).reverse().map((p) => ({
    label: fmtMonthYear(p.date as string),
    price: Number(p.priceIdr) / 1000,
  }))

  const latestPrice = prices[0]

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

  // Label Bulan Terpilih (e.g., "Februari 2026")
  const monthLabel = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  if (loadingBudget) {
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
            Anggaran & Biaya
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring realisasi anggaran operasional dan varians biaya periode <b>{monthLabel}</b>.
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
          icon="💰" label="Total Anggaran Ops" color="gold"
          value={fmtCurrencyShort(grandPlanned)} unit={`Plan ${monthLabel}`}
        />
        <KPICard
          icon="📊" label="Realisasi Aktual"
          color={overallVar > 5 ? 'red' : 'green'}
          value={fmtCurrencyShort(grandActual)}
          unit="Absorbed YTD"
          trend={overallVar} trendLabel="vs plan"
        />
        <KPICard
          icon="💵" label="Harga CPO Pasar" color="amber"
          value={latestPrice ? `${(Number(latestPrice.priceIdr) / 1000).toFixed(1)}K` : '—'}
          unit="IDR/kg saat ini"
        />
        <KPICard
          icon="📈" label="Variance Overall"
          color={overallVar > 0 ? 'red' : 'green'}
          value={`${overallVar > 0 ? '+' : ''}${overallVar.toFixed(1)}%`}
          unit={overallVar > 0 ? 'Over Budget' : 'Under Budget'}
        />
      </div>

      {/* ── Charts Row ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Budget vs Actual Bar Chart */}
        <ChartCard
          title={`Realisasi Anggaran: ${monthLabel}`}
          subtitle="Perbandingan Plan vs Actual per Estate (Juta IDR)"
          badge={overallVar > 5 ? 'Over Budget' : 'On Track'}
          badgeVariant={overallVar > 5 ? 'red' : 'green'}
          className="lg:col-span-2"
        >
          <div className="pt-4 h-70">
            {budgetChartData.length > 0 ? (
              <BarChart
                data={budgetChartData}
                xKey="name"
                height={260}
                bars={[
                  { key: 'planned', label: 'Anggaran', color: '#cbd5e1' }, // Slate-300
                  { key: 'actual',  label: 'Realisasi', color: '#0ea5e9' }, // Sky-500
                ]}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                Belum ada data anggaran untuk periode ini
              </div>
            )}
          </div>
        </ChartCard>

        {/* Cost Allocation Donut */}
        <ChartCard
          title="Komposisi Biaya"
          subtitle={`Breakdown ${monthLabel}`}
        >
          <div className="flex flex-col h-full">
            <div className="h-50 w-full relative my-2">
              {costDonutData.length > 0 ? (
                <DonutChart
                  data={costDonutData}
                  height={200}
                  innerLabel="Cost"
                  innerSub="Structure"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                  No Data
                </div>
              )}
            </div>
            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-2 border-t border-slate-100">
              {costDonutData.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate text-slate-600">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-700">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* ── Price Trend ────────────────────────────────────── */}
      {priceTrend.length > 0 && (
        <ChartCard title="Tren Harga Komoditas (12 Bulan)" subtitle="Pergerakan harga pasar CPO (IDR Ribu/Kg)">
          <div className="pt-4 h-60">
            <LineChart
              data={priceTrend}
              xKey="label"
              lines={[{ key: 'price', label: 'Harga CPO (IDR rb/kg)', color: '#d97706' }]} // Amber-600
              height={220}
            />
          </div>
        </ChartCard>
      )}

      {/* ── Detail Table ───────────────────────────────────── */}
      <ChartCard
        title={`Detail Varians Anggaran: ${monthLabel}`}
        subtitle="Analisis deviasi anggaran bulan terpilih"
        className="overflow-hidden"
      >
        <div className="mt-2 -mx-6 -mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                <tr>
                  <th className="px-6 py-4">Nama Estate</th>
                  <th className="px-6 py-4 text-right">Anggaran (Rp)</th>
                  <th className="px-6 py-4 text-right">Realisasi (Rp)</th>
                  <th className="px-6 py-4 text-right">Varians (Rp)</th>
                  <th className="px-6 py-4 text-right">Varians (%)</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {budgets.map((b) => (
                  <tr key={b.estate.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-700">{b.estate.name}</td>
                    <td className="px-6 py-4 text-right text-slate-600 font-mono text-xs">
                      {fmtCurrencyShort(b.totalPlanned)}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-800 font-mono text-xs">
                      {fmtCurrencyShort(b.totalAmount)}
                    </td>
                    <td className={`px-6 py-4 text-right font-mono text-xs font-bold ${b.variance > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      {b.variance > 0 ? '+' : ''}{fmtCurrencyShort(b.variance)}
                    </td>
                    <td className={`px-6 py-4 text-right font-mono text-xs font-bold ${b.variancePercent > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      {b.variancePercent > 0 ? '+' : ''}{fmtPercent(b.variancePercent)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge
                        color={b.status === 'OVER_BUDGET' ? 'red' : 'green'}
                        dot
                      >
                        {b.status === 'OVER_BUDGET' ? 'Over Budget' : 'On Budget'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {budgets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                      <div className="flex flex-col items-center gap-2">
                        <AlertCircle className="w-8 h-8 text-slate-300" />
                        <span>Belum ada data anggaran untuk periode {monthLabel}</span>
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
