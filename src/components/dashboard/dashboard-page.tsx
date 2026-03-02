'use client'

import { useState } from 'react'
import { useDashboardOverview, useKpiTrend, useEstateRanking } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { BarChart }  from '@/components/dashboard/charts/bar-chart'
import { fmtNumber, fmtCurrencyShort, fmtMonthYear } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar, AlertTriangle, Truck, Zap, Activity, ChevronLeft, ChevronRight } from 'lucide-react'

export default function DashboardPage() {
  const [currentDate, setCurrentDate] = useState(new Date())

  const yr  = currentDate.getFullYear()
  const mo  = currentDate.getMonth() + 1
  const som = new Date(yr, mo - 1, 1).toISOString().slice(0, 10)
  const eom = new Date(yr, mo, 0).toISOString().slice(0, 10)

  const { data: overviewData, isLoading } = useDashboardOverview({ startDate: som, endDate: eom })
  const { data: rankingData }             = useEstateRanking({ startDate: som, endDate: eom })
  const { data: trendData }               = useKpiTrend(6)

  const overview = overviewData?.data
  const t        = overview?.trend
  const kpis     = trendData?.data ?? []
  const ranking  = rankingData?.data ?? []

  const changeMonth = (n: number) => {
    const d = new Date(currentDate)
    d.setMonth(d.getMonth() + n)
    setCurrentDate(d)
  }

  const trendChart = kpis.map((k: any) => ({
    label: fmtMonthYear(k.date),
    cpo:   Number(k.totalCpoTon),
    rev:   +(Number(k.totalRevenue) / 1_000_000).toFixed(1),
  }))

  const yieldChart = ranking.slice(0, 8).map((e: any) => ({
    name:  (e.name as string)
      .replace('Estate ', '')
      .replace(' Estate', '')
      .slice(0, 12),
    yield: Number(e.yieldTonHa),
  }))

  const monthLabel = currentDate.toLocaleDateString('id-ID', {
    month: 'long',
    year:  'numeric',
  })

  if (isLoading) return (
    <div className="space-y-5 p-1">
      <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-72 bg-muted rounded-2xl animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-72 bg-muted rounded-2xl animate-pulse" />
        <div className="h-72 bg-muted rounded-2xl animate-pulse" />
      </div>
    </div>
  )

  return (
    <div className="space-y-5 sm:space-y-6 p-1 animate-fade-in">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-5 gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground leading-none">
            Executive Overview
          </h2>
          <p className="text-muted-foreground text-sm mt-1.5">
            Kinerja operasional periode{' '}
            <strong className="text-foreground">{monthLabel}</strong>.
          </p>
        </div>

        {/* Month navigator */}
        <div className="flex items-center bg-card border border-border rounded-xl p-1 shadow-sm shrink-0 self-start sm:self-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeMonth(-1)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2 px-3 min-w-36 justify-center border-x border-border">
            <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground whitespace-nowrap">{monthLabel}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => changeMonth(1)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KPICard
          icon="🌴"
          label="Produksi CPO"
          color="green"
          unit="ton bulan ini"
          value={fmtNumber(Number(overview?.millProduction?.cpoProducedTon ?? 0), 0)}
          trend={t?.cpo}
          trendLabel="vs bln lalu"
        />
        <KPICard
          icon="⚙️"
          label="Rata-rata OER"
          color="amber"
          unit="rendemen"
          value={`${Number(overview?.millProduction?.avgOerPercent ?? 0).toFixed(2)}%`}
          trend={t?.oer}
          trendLabel="vs bln lalu"
        />
        <KPICard
          icon="💵"
          label="Total Revenue"
          color="gold"
          unit="IDR"
          value={fmtCurrencyShort(Number(overview?.kpi?.totalRevenue ?? 0))}
          trend={t?.revenue}
          trendLabel="vs bln lalu"
        />
        <KPICard
          icon="📊"
          label="EBITDA"
          color="blue"
          unit="IDR"
          value={fmtCurrencyShort(Number(overview?.kpi?.ebitda ?? 0))}
          trend={t?.ebitda}
          trendLabel="vs bln lalu"
        />
      </div>

      {/* ── Trend Chart + Health Panel ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Line chart — 2 col */}
        <ChartCard
          title="Tren Performa Bisnis"
          subtitle="CPO (ton) & Revenue (Jt IDR) — 6 bulan terakhir"
          badge="6 Bulan"
          badgeVariant="blue"
          className="lg:col-span-2"
        >
          <div className="h-56 sm:h-64 lg:h-72 pt-1">
            {trendChart.length > 0
              ? <LineChart
                  data={trendChart}
                  xKey="label"
                  yAxisRight
                  lines={[
                    { key: 'cpo', label: 'CPO (ton)',        color: '#3b82f6' },
                    { key: 'rev', label: 'Revenue (Jt IDR)', color: '#22c55e', dashed: true, yAxisId: 'right' },
                  ]}
                />
              : <EmptyState label="Data tren belum tersedia" />}
          </div>
        </ChartCard>

        {/* Operational health — 1 col */}
        <Card className="flex flex-col">
          <CardContent className="p-4 sm:p-5 flex flex-col flex-1 gap-0">
            <div className="flex items-center gap-2 pb-3.5 border-b border-border mb-3.5">
              <Activity className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-bold text-foreground">Kesehatan Operasional</span>
            </div>
            <div className="flex flex-col gap-2.5 flex-1 justify-center">
              <HealthRow
                icon={AlertTriangle}
                label="System Alerts"
                sub="Peringatan Aktif"
                value={overview?.alerts?.activeCount ?? 0}
                color="red"
              />
              <HealthRow
                icon={Zap}
                label="AI Insights"
                sub="Anomali Data"
                value={overview?.outliers?.count ?? 0}
                color="amber"
              />
              <HealthRow
                icon={Truck}
                label="Supply Chain"
                sub="Total Trip"
                value={fmtNumber(overview?.transport?.tripCount ?? 0)}
                color="blue"
              />
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-2 pt-3.5 border-t border-border mt-3.5">
              {[
                { label: 'TBS Panen',  value: fmtNumber(Number(overview?.harvest?.totalWeightTon ?? 0), 0), unit: 'ton' },
                { label: 'Avg FFA',    value: `${Number(overview?.millProduction?.avgFfaPercent ?? 0).toFixed(1)}`, unit: '%' },
              ].map(({ label, value, unit }) => (
                <div key={label} className="bg-muted/50 rounded-lg p-2.5">
                  <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground font-mono mb-1">{label}</p>
                  <p className="font-mono font-bold text-foreground text-base leading-none">
                    {value}<span className="text-[11px] text-muted-foreground ml-0.5">{unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Yield Ranking Chart ── */}
      <ChartCard
        title={`Peringkat Yield Estate — ${monthLabel}`}
        subtitle="Estate dengan performa agronomi terbaik (Ton/Ha)"
        badge="Top Estates"
        badgeVariant="green"
      >
        <div className="h-56 sm:h-64 mt-1">
          {yieldChart.length > 0
            ? <BarChart
                data={yieldChart}
                xKey="name"
                bars={[{ key: 'yield', label: 'Yield (Ton/Ha)', color: 'hsl(var(--primary))' }]}
              />
            : <div className="h-full flex items-center justify-center">
                <EmptyState label={`Data ranking bulan ${monthLabel} belum tersedia`} />
              </div>}
        </div>
      </ChartCard>

    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────

function EmptyState({ label }: { label: string }) {
  return (
    <p className="text-sm italic text-muted-foreground text-center">{label}</p>
  )
}

function HealthRow({
  icon: Icon, label, sub, value, color,
}: {
  icon:  React.ElementType
  label: string
  sub:   string
  value: string | number
  color: 'red' | 'amber' | 'blue'
}) {
  const cfg = {
    red:   { wrap: 'bg-red-500/8 border-red-500/15',     text: 'text-red-500'   },
    amber: { wrap: 'bg-amber-500/8 border-amber-500/15', text: 'text-amber-500' },
    blue:  { wrap: 'bg-blue-500/8 border-blue-500/15',   text: 'text-blue-500'  },
  }[color]

  return (
    <div className={`flex items-center justify-between p-3 rounded-xl border ${cfg.wrap}`}>
      <div className="flex items-center gap-2.5 min-w-0">
        <div className={`w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center shrink-0 ${cfg.text}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground font-mono">{label}</p>
          <p className="text-xs sm:text-sm font-bold text-foreground truncate">{sub}</p>
        </div>
      </div>
      <span className={`text-lg sm:text-xl font-bold shrink-0 ml-2 ${cfg.text}`}>{value}</span>
    </div>
  )
}
