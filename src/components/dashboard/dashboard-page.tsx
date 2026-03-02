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
    const d = new Date(currentDate); d.setMonth(d.getMonth() + n); setCurrentDate(d)
  }

  const trendChart = kpis.map((k: any) => ({
    label: fmtMonthYear(k.date),
    cpo:   Number(k.totalCpoTon),
    rev:   Number(k.totalRevenue) / 1_000_000,
  }))

  const yieldChart = ranking.slice(0, 5).map((e: any) => ({
    name:  (e.name as string).replace('Estate ', '').replace(' Estate', '').slice(0, 15),
    yield: Number(e.yieldTonHa),
  }))

  const monthLabel = currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  if (isLoading) return (
    <div className="space-y-6 p-1">
      <div className="h-8 w-56 bg-muted rounded-lg animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-80 bg-muted rounded-2xl animate-pulse" />
    </div>
  )

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border pb-6 gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">Executive Overview</h2>
          <p className="text-muted-foreground text-sm mt-2">
            Kinerja operasional periode <strong className="text-foreground">{monthLabel}</strong>.
          </p>
        </div>
        <div className="flex items-center bg-card border border-border rounded-xl p-1 shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => changeMonth(-1)}
            className="h-9 w-9 rounded-lg text-muted-foreground hover:text-primary">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2 px-4 min-w-44 justify-center border-x border-border">
            <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground">{monthLabel}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => changeMonth(1)}
            className="h-9 w-9 rounded-lg text-muted-foreground hover:text-primary">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard icon="🌴" label="Produksi CPO" color="green" unit="ton bulan ini"
          value={fmtNumber(Number(overview?.millProduction?.cpoProducedTon ?? 0), 0)}
          trend={t?.cpo} trendLabel="vs bln lalu"
          detail={{
            description: 'Total CPO yang diproduksi seluruh unit PKS dalam periode bulan ini.',
            rows: [
              { label: 'PKS Aktif',       value: overview?.millProduction?.activeMills    ?? '—', accent: 'green'   },
              { label: 'CPO Produced',    value: `${fmtNumber(Number(overview?.millProduction?.cpoProducedTon ?? 0), 0)} ton` },
              { label: 'Palm Kernel (PK)', value: `${fmtNumber(Number(overview?.millProduction?.pkProducedTon ?? 0), 0)} ton` },
            ],
            note: 'Data diperbarui setiap hari dari laporan produksi pabrik.',
          }}
        />
        <KPICard icon="⚙️" label="Rata-rata OER" color="amber" unit="rendemen"
          value={`${Number(overview?.millProduction?.avgOerPercent ?? 0).toFixed(2)}%`}
          trend={t?.oer} trendLabel="vs bln lalu"
          detail={{
            description: 'Oil Extraction Rate (OER) — persentase CPO yang dihasilkan dari setiap ton TBS yang diproses.',
            rows: [
              { label: 'OER Saat Ini',  value: `${Number(overview?.millProduction?.avgOerPercent ?? 0).toFixed(2)}%`, accent: Number(overview?.millProduction?.avgOerPercent ?? 0) >= 21 ? 'green' : 'red' },
              { label: 'Target OER',    value: '21.50%', accent: 'blue' },
              { label: 'Avg FFA',       value: `${Number(overview?.millProduction?.avgFfaPercent ?? 0).toFixed(2)}%`, accent: Number(overview?.millProduction?.avgFfaPercent ?? 0) > 3.5 ? 'red' : 'green' },
            ],
            note: 'Target OER industri kelapa sawit adalah 21–23%. FFA di bawah 3.5% dianggap baik.',
          }}
        />
        <KPICard icon="💵" label="Total Revenue" color="gold" unit="IDR"
          value={fmtCurrencyShort(Number(overview?.kpi?.totalRevenue ?? 0))}
          trend={t?.revenue} trendLabel="vs bln lalu"
          detail={{
            description: 'Total pendapatan dari penjualan CPO dan produk turunan kelapa sawit bulan ini.',
            rows: [
              { label: 'Revenue CPO',   value: fmtCurrencyShort(Number(overview?.kpi?.revenueCpo ?? overview?.kpi?.totalRevenue ?? 0)) },
              { label: 'Revenue PK',    value: fmtCurrencyShort(Number(overview?.kpi?.revenuePk   ?? 0)) },
              { label: 'Total Revenue', value: fmtCurrencyShort(Number(overview?.kpi?.totalRevenue ?? 0)), accent: 'green' },
            ],
            note: 'Revenue dihitung berdasarkan harga jual CPO dan volume produksi bulan berjalan.',
          }}
        />
        <KPICard icon="📊" label="EBITDA Margin" color="blue" unit="IDR"
          value={fmtCurrencyShort(Number(overview?.kpi?.ebitda ?? 0))}
          trend={t?.ebitda} trendLabel="vs bln lalu"
          detail={{
            description: 'EBITDA mencerminkan laba operasional sebelum bunga, pajak, depresiasi, dan amortisasi.',
            rows: [
              { label: 'EBITDA',       value: fmtCurrencyShort(Number(overview?.kpi?.ebitda        ?? 0)), accent: 'blue'  },
              { label: 'Total Biaya',  value: fmtCurrencyShort(Number(overview?.kpi?.totalCost     ?? 0)), accent: 'amber' },
              { label: 'Net Profit',   value: fmtCurrencyShort(Number(overview?.kpi?.netProfit     ?? 0)), accent: Number(overview?.kpi?.netProfit ?? 0) >= 0 ? 'green' : 'red' },
            ],
            note: 'EBITDA Margin yang sehat untuk perkebunan sawit umumnya di atas 25%.',
          }}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ChartCard title="Tren Performa Bisnis" subtitle="Data 6 bulan terakhir"
          badge="Market Analysis" badgeVariant="blue" className="lg:col-span-2">
          <div className="pt-2 h-80">
            {trendChart.length > 0 ? (
              <LineChart data={trendChart} xKey="label" height={320} yAxisRight lines={[
                { key: 'cpo', label: 'CPO (ton)',        color: '#10b981' },
                { key: 'rev', label: 'Revenue (Jt IDR)', color: '#6366f1', dashed: true, yAxisId: 'right' },
              ]} />
            ) : <EmptyState label="Data tren belum tersedia" />}
          </div>
        </ChartCard>

        <Card className="flex flex-col">
          <CardContent className="p-5 flex flex-col flex-1">
            <div className="flex items-center gap-2 pb-4 border-b border-border mb-4">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-sm font-bold text-foreground">Kesehatan Operasional</span>
            </div>
            <div className="space-y-3 flex-1">
              <HealthRow icon={AlertTriangle} label="System Alerts"  sub="Peringatan Aktif"
                value={overview?.alerts?.activeCount ?? 0} color="red" />
              <HealthRow icon={Zap}           label="AI Insights"    sub="Anomali Data"
                value={overview?.outliers?.count ?? 0} color="amber" />
              <HealthRow icon={Truck}         label="Supply Chain"   sub="Total Trip"
                value={fmtNumber(overview?.transport?.tripCount ?? 0)} color="blue" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Yield ranking */}
      <ChartCard title={`Peringkat Yield Estate — ${monthLabel}`}
        subtitle="Estate dengan performa agronomi terbaik (Ton/Ha)">
        <div className="mt-4 mb-2">
          {yieldChart.length > 0
            ? <div className="pt-1 h-72">
                <BarChart data={yieldChart} xKey="name" height={288}
                  bars={[{ key: 'yield', label: 'Yield (Ton/Ha)', color: '#10b981' }]} colorByValue="yield" />
              </div>
            : <div className="h-64 flex items-center justify-center">
                <EmptyState label={`Data ranking bulan ${monthLabel} belum tersedia`} />
              </div>}
        </div>
      </ChartCard>
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return <p className="text-sm italic text-muted-foreground text-center">{label}</p>
}

function HealthRow({ icon: Icon, label, sub, value, color }: {
  icon: React.ElementType; label: string; sub: string; value: string | number
  color: 'red' | 'amber' | 'blue'
}) {
  const cfg = {
    red:   { wrap: 'bg-red-500/8 border-red-500/15',     text: 'text-red-500'   },
    amber: { wrap: 'bg-amber-500/8 border-amber-500/15', text: 'text-amber-500' },
    blue:  { wrap: 'bg-blue-500/8 border-blue-500/15',   text: 'text-blue-500'  },
  }[color]
  return (
    <div className={`flex items-center justify-between p-3.5 rounded-xl border ${cfg.wrap}`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center ${cfg.text}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-sm font-bold text-foreground">{sub}</p>
        </div>
      </div>
      <span className={`text-xl font-bold ${cfg.text}`}>{value}</span>
    </div>
  )
}
