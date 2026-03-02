'use client'

import { useState } from 'react'
import { useBudgetVariance, useCostAllocation, useCommodityPrices } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { BarChart, DonutChart } from '@/components/dashboard/charts/bar-chart'
import { LineChart, AreaChart } from '@/components/dashboard/charts/line-chart'
import { Badge } from '@/components/ui/badge'
import { cn, fmtCurrencyShort, fmtPercent, fmtMonthYear } from '@/lib/utils'
import type { BudgetVarianceItem, CostAllocation } from '@/types'
import { AlertCircle, TrendingUp, CalendarDays } from 'lucide-react'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

const COST_COLORS = ['#10b981','#f59e0b','#0ea5e9','#eab308','#64748b','#ef4444']

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export default function FinancePage() {
  const now = new Date()
  const [year,  setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const startOfMonth = new Date(year, month - 1, 1).toISOString().slice(0, 10)
  const endOfMonth   = new Date(year, month, 0).toISOString().slice(0, 10)

  const { data: budgetData, isLoading } = useBudgetVariance({ year, month })
  const { data: costData }              = useCostAllocation({ startDate: startOfMonth, endDate: endOfMonth })
  const { data: priceData }             = useCommodityPrices({ limit: 12 })

  const budgets: BudgetVarianceItem[] = budgetData?.data ?? []
  const costs: CostAllocation[]       = costData?.data ?? []
  const prices: any[]                 = priceData?.data ?? []

  const grandPlanned = budgets.reduce((s, b) => s + b.totalPlanned, 0)
  const grandActual  = budgets.reduce((s, b) => s + b.totalAmount, 0)
  const overallVar   = grandPlanned > 0 ? ((grandActual - grandPlanned) / grandPlanned * 100) : 0

  const budgetChart = budgets.map(b => ({
    name:    b.estate.code,
    planned: b.totalPlanned / 1_000_000,
    actual:  b.totalAmount  / 1_000_000,
  }))

  const costDonut = costs.slice(0, 6).map((c, i) => ({
    name:  c.costType,
    value: c.sharePercent,
    color: COST_COLORS[i] ?? '#64748b',
  }))

  const priceTrend = prices.slice(0, 12).reverse().map(p => ({
    label: fmtMonthYear(p.date),
    price: Number(p.priceIdr) / 1000,
  }))

  const latestPrice = prices[0]
  const monthLabel  = `${MONTHS[month - 1]} ${year}`
  const years       = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i)

  if (isLoading) return (
    <div className="space-y-6 p-1">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-64 bg-muted rounded-2xl animate-pulse" />
    </div>
  )

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-border pb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">Anggaran &amp; Biaya</h2>
          <p className="text-muted-foreground text-sm mt-2">
            Realisasi anggaran operasional periode <strong className="text-foreground">{monthLabel}</strong>.
          </p>
        </div>
        {/* Month/Year selectors */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-muted-foreground mr-1">
            <CalendarDays className="w-4 h-4" />
          </div>
          <Select value={String(month)} onValueChange={v => setMonth(Number(v))}>
            <SelectTrigger className="h-9 w-36 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, i) => <SelectItem key={i+1} value={String(i+1)}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={String(year)} onValueChange={v => setYear(Number(v))}>
            <SelectTrigger className="h-9 w-24 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard icon="💰" label="Total Anggaran" color="gold"
          value={fmtCurrencyShort(grandPlanned)} unit={`Plan ${monthLabel}`}
          detail={{
            description: 'Total anggaran yang direncanakan untuk seluruh estate pada periode ini.',
            rows: [
              { label: 'Total Plan',    value: fmtCurrencyShort(grandPlanned), accent: 'default' },
              { label: 'Total Aktual',  value: fmtCurrencyShort(grandActual),  accent: overallVar > 5 ? 'red' : 'green' },
              { label: 'Sisa Anggaran', value: fmtCurrencyShort(grandPlanned - grandActual), accent: grandPlanned - grandActual >= 0 ? 'green' : 'red' },
            ],
            note: 'Anggaran direncanakan di awal periode berdasarkan target produksi dan operasional.',
          }}
        />
        <KPICard icon="📊" label="Realisasi Aktual" color={overallVar > 5 ? 'red' : 'green'}
          value={fmtCurrencyShort(grandActual)} unit="Absorbed" trend={overallVar} trendLabel="vs plan"
          detail={{
            description: 'Total biaya yang sudah terserap (terealisasi) dari anggaran yang direncanakan.',
            rows: [
              { label: 'Realisasi',       value: fmtCurrencyShort(grandActual), accent: overallVar > 5 ? 'red' : 'green' },
              { label: 'Serapan (%)',     value: grandPlanned ? `${((grandActual / grandPlanned) * 100).toFixed(1)}%` : '—', accent: overallVar > 5 ? 'red' : 'green' },
              { label: 'Variance',        value: `${overallVar > 0 ? '+' : ''}${overallVar.toFixed(1)}%`, accent: overallVar > 5 ? 'red' : 'green' },
            ],
            note: 'Variance positif berarti realisasi melebihi anggaran (over budget).',
          }}
        />
        <KPICard icon="💵" label="Harga CPO Pasar" color="amber"
          value={latestPrice ? `${(Number(latestPrice.priceIdr)/1000).toFixed(1)}K` : '—'} unit="IDR/kg"
          detail={{
            description: 'Harga pasar CPO terkini dalam Rupiah per kilogram.',
            rows: [
              { label: 'Harga CPO',      value: latestPrice ? `Rp ${Number(latestPrice.priceIdr).toLocaleString('id-ID')}/kg` : '—', accent: 'amber' },
              { label: 'Tanggal Update', value: latestPrice?.date ?? '—' },
            ],
            note: 'Harga CPO mengacu pada Harga Patokan Petani (HPP) dan KPBN. Diperbarui berkala.',
          }}
        />
        <KPICard icon="📈" label="Variance Overall" color={overallVar > 0 ? 'red' : 'green'}
          value={`${overallVar > 0 ? '+' : ''}${overallVar.toFixed(1)}%`}
          unit={overallVar > 0 ? 'Over Budget' : 'Under Budget'}
          detail={{
            description: 'Selisih persentase antara realisasi biaya dan anggaran yang direncanakan.',
            rows: [
              { label: 'Variance',       value: `${overallVar > 0 ? '+' : ''}${overallVar.toFixed(1)}%`, accent: overallVar > 5 ? 'red' : overallVar > 0 ? 'amber' : 'green' },
              { label: 'Status',         value: overallVar > 5 ? 'Over Budget 🚨' : overallVar > 0 ? 'Sedikit Over' : 'On Track ✅', accent: overallVar > 5 ? 'red' : overallVar > 0 ? 'amber' : 'green' },
            ],
            note: 'Variance di atas 5% memerlukan review dan tindakan korektif dari manajemen.',
          }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ChartCard title={`Realisasi Anggaran — ${monthLabel}`}
          subtitle="Plan vs Actual per Estate (Juta IDR)"
          badge={overallVar > 5 ? 'Over Budget' : 'On Track'}
          badgeVariant={overallVar > 5 ? 'red' : 'green'}
          className="lg:col-span-2">
          <div className="h-80">
            {budgetChart.length > 0
              ? <BarChart data={budgetChart} xKey="name" height={320}
                  bars={[{ key: 'planned', label: 'Anggaran', color: '#94a3b8' }, { key: 'actual', label: 'Realisasi', color: '#0ea5e9' }]} />
              : <EmptyState label="Belum ada data anggaran untuk periode ini" />}
          </div>
        </ChartCard>

        <ChartCard title="Komposisi Biaya" subtitle={`Breakdown ${monthLabel}`}>
          <div className="h-72 flex flex-col">
            <div className="flex-1 min-h-0">
              {costDonut.length > 0
                ? <DonutChart data={costDonut} height={180} innerLabel="Cost" innerSub="Structure" />
                : <EmptyState label="No Data" />}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-3 border-t border-border mt-auto">
              {costDonut.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-bold text-foreground font-mono ml-1">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Price trend */}
      {priceTrend.length > 0 && (
        <ChartCard title="Tren Harga Komoditas (12 Bulan)"
          subtitle="Pergerakan harga pasar CPO (IDR Ribu/Kg)"
          badge="Market Price" badgeVariant="amber"
          headerRight={
            <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-mono font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              {latestPrice ? `${(Number(latestPrice.priceIdr)/1000).toFixed(1)}K` : '—'}
            </div>
          }>
          <div className="h-80">
            <AreaChart data={priceTrend} xKey="label" height={320}
              fillOpacity={0.18}
              areas={[{ key: 'price', label: 'Harga CPO (IDR rb/kg)', color: '#d97706' }]} />
          </div>
        </ChartCard>
      )}

      {/* Budget detail table */}
      <ChartCard title={`Detail Varians Anggaran — ${monthLabel}`}
        subtitle="Analisis deviasi anggaran bulan terpilih" className="overflow-hidden">
        <div className="-mx-5 -mb-5 mt-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  {['Nama Estate','Anggaran (Rp)','Realisasi (Rp)','Varians (Rp)','Varians (%)','Status'].map((h, i) => (
                    <th key={i} className={cn(
                      'px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono whitespace-nowrap',
                      i >= 1 && i <= 4 ? 'text-right' : i === 5 ? 'text-center' : ''
                    )}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {budgets.map(b => (
                  <tr key={b.estate.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4 font-medium text-foreground whitespace-nowrap">{b.estate.name}</td>
                    <td className="px-5 py-4 text-right font-mono text-xs text-muted-foreground">{fmtCurrencyShort(b.totalPlanned)}</td>
                    <td className="px-5 py-4 text-right font-mono text-xs font-semibold text-foreground">{fmtCurrencyShort(b.totalAmount)}</td>
                    <td className={cn('px-5 py-4 text-right font-mono text-xs font-bold', b.variance > 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400')}>
                      {b.variance > 0 ? '+' : ''}{fmtCurrencyShort(b.variance)}
                    </td>
                    <td className={cn('px-5 py-4 text-right font-mono text-xs font-bold', b.variancePercent > 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400')}>
                      {b.variancePercent > 0 ? '+' : ''}{fmtPercent(b.variancePercent)}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <Badge variant="outline" className={cn('text-[10px] font-mono gap-1',
                        b.status === 'OVER_BUDGET'
                          ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800')}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                        {b.status === 'OVER_BUDGET' ? 'Over Budget' : 'On Budget'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {budgets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <AlertCircle className="w-8 h-8 opacity-20" />
                        <span className="text-sm italic">Belum ada data anggaran untuk periode {monthLabel}</span>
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

function EmptyState({ label }: { label: string }) {
  return <div className="h-full flex items-center justify-center text-muted-foreground text-sm italic">{label}</div>
}
