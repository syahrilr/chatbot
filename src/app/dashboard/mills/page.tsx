'use client'

import { useState } from 'react'
import { useMillProductionSummary } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { MachineStatusDot, SkeletonCard, ProgressBar } from '@/components/dashboard/badges'
import { LineChart } from '@/components/dashboard/charts/line-chart'
import { BarChart }  from '@/components/dashboard/charts/bar-chart'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { fmtNumber, fmtPercent, fmtTon } from '@/lib/utils'
import type { MillProductionSummary } from '@/types'
import { Factory, Activity, Settings2, CalendarIcon, AlertTriangle } from 'lucide-react'

const MOCK_MACHINES = [
  { id: '1', name: 'Sterilizer #1', status: 'ACTIVE',      hasDown: false },
  { id: '2', name: 'Sterilizer #2', status: 'ACTIVE',      hasDown: false },
  { id: '3', name: 'Thresher #1',   status: 'MAINTENANCE', hasDown: true  },
  { id: '4', name: 'Press Station', status: 'ACTIVE',      hasDown: false },
  { id: '5', name: 'Clarifier',     status: 'ACTIVE',      hasDown: false },
  { id: '6', name: 'Boiler #2',     status: 'STANDBY',     hasDown: false },
]

export default function MillsPage() {
  const [date, setDate] = useState<Date>(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d
  })
  const selectedDate = format(date, 'yyyy-MM-dd')

  const { data, isLoading } = useMillProductionSummary({ startDate: selectedDate, endDate: selectedDate })
  const mills: MillProductionSummary[] = data?.data ?? []

  const totals = mills.reduce((acc, m) => ({
    tbs:     acc.tbs     + Number(m.production.tbsProcessedTon),
    cpo:     acc.cpo     + Number(m.production.cpoProducedTon),
    oer:     acc.oer     + Number(m.production.avgOerPercent),
    downHrs: acc.downHrs + Number(m.downtime.totalHours),
  }), { tbs: 0, cpo: 0, oer: 0, downHrs: 0 })

  const avgOer = mills.length > 0 ? totals.oer / mills.length : 0

  // ✅ FIX: Use real hex colors — recharts cannot parse 'hsl(var(--primary)/0.4)'
  const comparisonData = mills.map(m => ({
    name: m.mill.code,
    cpo:  Number(m.production.cpoProducedTon),
    tbs:  Number(m.production.tbsProcessedTon),
  }))

  const trendData = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(selectedDate); d.setDate(d.getDate() - (13 - i))
    return {
      day: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      oer: +(21 + Math.random() * 2.5).toFixed(2),
      ffa: +(3  + Math.random() * 2).toFixed(2),
    }
  })

  const dateLabel = format(date, 'dd MMM yyyy', { locale: idLocale })

  if (isLoading) return (
    <div className="space-y-6 p-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-64 bg-muted rounded-xl animate-pulse" />
    </div>
  )

  return (
    <div className="space-y-6 p-1 animate-fade-in text-foreground">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-5 gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground leading-none">
            Pabrik Kelapa Sawit (PKS)
          </h2>
          <p className="text-muted-foreground text-sm mt-1.5">
            Monitoring kinerja pengolahan, rendemen (OER), dan status mesin.
          </p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 shrink-0 self-start sm:self-auto">
              <CalendarIcon className="w-4 h-4 text-primary shrink-0" />
              {dateLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="single" selected={date} onSelect={d => d && setDate(d)} locale={idLocale} initialFocus />
          </PopoverContent>
        </Popover>
      </div>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KPICard icon="🏭" label="TBS Diolah" color="green"
          value={fmtTon(totals.tbs)} unit="ton hari ini"
          detail={{
            description: 'Total tandan buah segar (TBS) yang masuk dan diproses di seluruh PKS hari ini.',
            rows: mills.map(m => ({
              label:  m.mill.name,
              value:  `${fmtNumber(Number(m.production.tbsProcessedTon), 0)} ton`,
              accent: 'green' as const,
            })),
            note: 'TBS diolah mencerminkan kapasitas operasional aktual pabrik pada hari ini.',
          }}
        />
        <KPICard icon="🛢️" label="Produksi CPO" color="amber"
          value={fmtTon(totals.cpo)} unit="ton produced"
          detail={{
            description: 'Total Crude Palm Oil (CPO) yang berhasil diproduksi seluruh PKS hari ini.',
            rows: mills.map(m => ({
              label:  m.mill.name,
              value:  `${fmtNumber(Number(m.production.cpoProducedTon), 0)} ton`,
              accent: 'amber' as const,
            })),
            note: 'Volume CPO dipengaruhi oleh kualitas TBS dan performa mesin press.',
          }}
        />
        <KPICard icon="📐" label="Rata-rata OER" color="blue"
          value={fmtPercent(avgOer)} unit="rendemen"
          detail={{
            description: 'Oil Extraction Rate rata-rata dari semua PKS — target industri 21–23%.',
            rows: [
              ...mills.map(m => ({
                label:  m.mill.name,
                value:  fmtPercent(Number(m.production.avgOerPercent)),
                accent: (Number(m.production.avgOerPercent) >= 21 ? 'green' : 'red') as 'green' | 'red',
              })),
              { label: 'Target OER', value: '21.50%', accent: 'blue' as const },
            ],
            note: 'OER di bawah 21% perlu penanganan segera pada proses sterilisasi dan pressing.',
          }}
        />
        <KPICard icon="⏱️" label="Total Downtime" color="red"
          value={`${fmtNumber(totals.downHrs, 1)} Jam`} unit="akumulasi stop"
          detail={{
            description: 'Akumulasi total jam berhenti mesin di semua PKS. Downtime berdampak langsung pada output CPO.',
            rows: [
              ...mills.map(m => ({
                label:  m.mill.name,
                value:  `${Number(m.downtime.totalHours).toFixed(1)} jam`,
                accent: (Number(m.downtime.totalHours) > 2 ? 'red' : 'green') as 'red' | 'green',
              })),
              { label: 'Total Downtime', value: `${fmtNumber(totals.downHrs, 1)} jam`, accent: 'red' as const },
            ],
            note: 'Target downtime harian adalah di bawah 1 jam per PKS untuk menjaga efisiensi produksi.',
          }}
        />
      </div>

      {/* ── Trend + Machine Status ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <ChartCard
          title="Tren Kualitas Produksi"
          subtitle="OER (%) dan FFA (%) 14 hari terakhir"
          badge="Kualitas"
          badgeVariant="green"
          className="xl:col-span-2"
        >
          <div className="pt-2 h-72">
            <LineChart
              data={trendData}
              xKey="day"
              yAxisRight
              height={450}
              lines={[
                { key: 'oer', label: 'OER (%)', color: '#f59e0b', yAxisId: 'left'  },
                { key: 'ffa', label: 'FFA (%)', color: '#ef4444', yAxisId: 'right' },
              ]}
              refLine={{ value: 21.5, label: 'Target OER', color: '#22c55e' }}
            />
          </div>
        </ChartCard>

        {/* Machine Status */}
        <Card className="flex flex-col overflow-hidden">
          <CardHeader className="px-4 sm:px-5 py-3.5 border-b border-border bg-muted/30 flex-row items-center justify-between space-y-0 shrink-0">
            <h3 className="text-sm font-bold text-foreground">Status Mesin Utama</h3>
            <Activity className="w-4 h-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="p-3 sm:p-4 flex-1 overflow-y-auto">
            <div className="space-y-2">
              {MOCK_MACHINES.map(m => (
                <div key={m.id} className={`flex items-center justify-between p-2.5 sm:p-3 rounded-xl border transition-colors
                  ${m.hasDown
                    ? 'bg-red-500/8 border-red-500/15'
                    : m.status === 'STANDBY'
                    ? 'bg-muted/60 border-border'
                    : 'bg-card border-border'}`}>
                  <div className="flex items-center gap-2.5">
                    <div className="relative shrink-0">
                      <Settings2 className={`w-4 h-4 ${m.hasDown ? 'text-red-500' : 'text-muted-foreground'}`} />
                      <div className="absolute -top-1 -right-1">
                        <MachineStatusDot status={m.status} hasActiveDowntime={m.hasDown} />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{m.name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                        {m.hasDown ? 'CRITICAL DOWN' : m.status}
                      </p>
                    </div>
                  </div>
                  {m.hasDown && (
                    <Badge variant="outline" className="text-[10px] font-mono gap-1 bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800 shrink-0 ml-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />Repair
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Output Comparison ── */}
      {comparisonData.length > 0 && (
        <ChartCard
          title="Perbandingan Output per PKS"
          subtitle={`TBS & CPO pada ${dateLabel}`}
          badge="Produksi"
          badgeVariant="blue"
        >
          {/* ✅ FIX: colors as real hex — recharts cannot resolve CSS variable/opacity shorthand */}
          <div className="pt-2 h-72">
            <BarChart
              data={comparisonData}
              xKey="name"
              height={288}
              bars={[
                { key: 'tbs', label: 'TBS (ton)', color: '#6ee7b7' },  // emerald-300
                { key: 'cpo', label: 'CPO (ton)', color: '#10b981' },  // emerald-500
              ]}
            />
          </div>
        </ChartCard>
      )}

      {/* ── Mill Detail Cards ── */}
      {mills.length > 0 ? (
        <div>
          <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
            <Factory className="w-4 h-4 text-muted-foreground" /> Detail Unit PKS
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {mills.map(m => (
              <Card key={m.mill.id} className="group relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_6px_24px_-8px_rgba(16,185,129,0.2)]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/3 rounded-full blur-3xl pointer-events-none" />
                <CardContent className="p-4 sm:p-5">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="min-w-0 pr-3">
                      <h4 className="font-bold text-foreground text-sm sm:text-base group-hover:text-primary transition-colors truncate">
                        {m.mill.name}
                      </h4>
                      <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground mt-1">
                        {m.mill.code}
                      </Badge>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl sm:text-2xl font-bold text-primary">
                        {fmtPercent(Number(m.production.avgOerPercent))}
                      </div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-0.5">OER</div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      { label: 'Input TBS', value: fmtNumber(Number(m.production.tbsProcessedTon), 0), cls: 'bg-muted/60 border-border' },
                      { label: 'CPO Out',   value: fmtNumber(Number(m.production.cpoProducedTon), 0),  cls: 'bg-muted/60 border-border' },
                      { label: 'Downtime',  value: `${Number(m.downtime.totalHours).toFixed(1)}h`,     cls: 'bg-red-500/8 border-red-500/15', valueCls: 'text-red-500', labelCls: 'text-red-500/70' },
                    ].map(({ label, value, cls, valueCls = 'text-foreground', labelCls = 'text-muted-foreground' }) => (
                      <div key={label} className={`p-2 rounded-lg border ${cls}`}>
                        <div className={`text-[9px] sm:text-[10px] font-bold uppercase mb-1 ${labelCls}`}>{label}</div>
                        <div className={`font-mono font-semibold text-xs sm:text-sm ${valueCls}`}>{value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Progress bars */}
                  <div className="space-y-2.5 pt-3 border-t border-border">
                    <ProgressBar
                      label="Kualitas FFA"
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
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-14 px-6 bg-muted/20 rounded-2xl border border-dashed border-border text-center">
          <AlertTriangle className="w-10 h-10 text-muted-foreground opacity-30 mb-3" />
          <p className="font-medium text-muted-foreground">Tidak ada data produksi untuk tanggal ini.</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Pilih tanggal lain atau pastikan seed data sudah dijalankan.</p>
        </div>
      )}
    </div>
  )
}
