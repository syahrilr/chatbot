'use client'

import { useState } from 'react'
import { useLogisticsSummary, useLogisticsTrips, useBottlenecks } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { BarChart, DonutChart } from '@/components/dashboard/charts/bar-chart'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { fmtNumber, fmtCurrencyShort, fmtDateTime, cn } from '@/lib/utils'
import type { TransportTrip } from '@/types'
import { CalendarIcon, Truck, AlertOctagon, DollarSign, Timer, MapPin } from 'lucide-react'

const STATUS_COLOR: Record<string, string> = {
  COMPLETED:  'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  ON_ROUTE:   'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  LOADING:    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  BREAKDOWN:  'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  PENDING:    'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  ON_TIME:    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  DELAYED:    'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  IN_TRANSIT: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  CANCELLED:  'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
}

const STATUS_HEX: Record<string, string> = {
  COMPLETED: '#10b981', ON_ROUTE: '#3b82f6', LOADING: '#f59e0b', BREAKDOWN: '#ef4444',
  PENDING: '#94a3b8', ON_TIME: '#10b981', DELAYED: '#ef4444', IN_TRANSIT: '#3b82f6',
  CANCELLED: '#6b7280',
}

interface BottleneckItem { location: string; delayReason: string; totalDelayMinutes: number; occurrences: number }
interface StatusItem { status: string | null; count: number }

export default function LogisticsPage() {
  const [date, setDate] = useState<Date>(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d
  })
  const selectedDate = format(date, 'yyyy-MM-dd')

  const { data: summaryData, isLoading } = useLogisticsSummary({ startDate: selectedDate, endDate: selectedDate })
  const { data: tripsData }              = useLogisticsTrips({ startDate: selectedDate, endDate: selectedDate, limit: 100 })
  const { data: bnData }                 = useBottlenecks({ startDate: selectedDate, endDate: selectedDate })

  const summary                        = summaryData?.data
  const trips: TransportTrip[]         = tripsData?.data ?? []
  const bottlenecks: BottleneckItem[]  = bnData?.data ?? []
  const byStatus: StatusItem[]         = summary?.trips?.byStatus ?? []

  const statusChart = byStatus.map(s => ({
    name: s.status ?? 'UNKNOWN', value: s.count,
    color: STATUS_HEX[s.status ?? ''] ?? '#94a3b8',
  }))
  const totalTrips = statusChart.reduce((a, c) => a + c.value, 0)

  const bnChart = bottlenecks.slice(0, 8).map(b => ({
    name:  (b.location ?? '—').slice(0, 15),
    delay: b.totalDelayMinutes ?? 0,
  }))

  const dateLabel = format(date, 'EEEE, dd MMMM yyyy', { locale: idLocale })

  if (isLoading) return (
    <div className="space-y-6 p-1">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-64 bg-muted rounded-xl animate-pulse" />
    </div>
  )

  return (
    <div className="space-y-8 p-1 animate-fade-in text-foreground">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border pb-6 gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">Logistik &amp; Transportasi</h2>
          <p className="text-muted-foreground text-sm mt-2">Monitoring armada, efisiensi rute, dan log pengiriman TBS.</p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2 h-9 px-3 text-sm font-medium">
              <CalendarIcon className="w-4 h-4 text-primary shrink-0" />
              {format(date, 'dd MMM yyyy', { locale: idLocale })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="single" selected={date} onSelect={d => d && setDate(d)} locale={idLocale} initialFocus />
          </PopoverContent>
        </Popover>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard icon="🚛" label="Total Trip"          color="green"
          value={fmtNumber(summary?.trips?.total ?? 0)} unit="trip hari ini"
          detail={{
            description: 'Total perjalanan pengiriman TBS dari estate ke PKS yang tercatat hari ini.',
            rows: [
              { label: 'Total Trip',         value: fmtNumber(summary?.trips?.total ?? 0), accent: 'green' },
              { label: 'Trip Selesai',       value: fmtNumber(summary?.trips?.completed ?? 0), accent: 'green' },
              { label: 'Trip Pending/Delay', value: fmtNumber((summary?.trips?.total ?? 0) - (summary?.trips?.completed ?? 0)), accent: 'amber' },
            ],
            note: 'Trip dihitung dari data surat jalan kendaraan yang masuk ke sistem timbangan.',
          }}
        />
        <KPICard icon="⚖️" label="Total Kargo"         color="amber"
          value={fmtNumber(summary?.trips?.totalCargoTon ?? 0, 0)} unit="ton"
          detail={{
            description: 'Total tonase TBS yang telah diangkut oleh seluruh armada kendaraan hari ini.',
            rows: [
              { label: 'Total Kargo',        value: `${fmtNumber(summary?.trips?.totalCargoTon ?? 0, 0)} ton`, accent: 'amber' },
              { label: 'Rata-rata/Trip',     value: summary?.trips?.total ? `${((summary.trips.totalCargoTon ?? 0) / summary.trips.total).toFixed(1)} ton` : '—' },
            ],
            note: 'Kargo diukur dari net weight di timbangan PKS setelah pengurangan berat kendaraan.',
          }}
        />
        <KPICard icon="⛽" label="Konsumsi BBM"        color="blue"
          value={fmtNumber(summary?.trips?.totalFuelLiter ?? 0)} unit="liter"
          detail={{
            description: 'Total konsumsi bahan bakar kendaraan angkut TBS hari ini.',
            rows: [
              { label: 'Total BBM',          value: `${fmtNumber(summary?.trips?.totalFuelLiter ?? 0)} L`, accent: 'blue' },
              { label: 'Efisiensi/Trip',     value: summary?.trips?.total ? `${((summary.trips.totalFuelLiter ?? 0) / summary.trips.total).toFixed(1)} L/trip` : '—' },
            ],
            note: 'Konsumsi BBM dipantau untuk efisiensi biaya operasional logistik.',
          }}
        />
        <KPICard icon="🚨" label="Kejadian Bottleneck"  color="red"
          value={fmtNumber(summary?.bottlenecks?.total ?? 0)} unit="insiden delay"
          detail={{
            description: 'Jumlah kejadian bottleneck atau keterlambatan dalam rantai logistik hari ini.',
            rows: [
              { label: 'Total Bottleneck', value: fmtNumber(summary?.bottlenecks?.total ?? 0), accent: summary?.bottlenecks?.total > 0 ? 'red' : 'green' },
              { label: 'Pabrik Antri',     value: fmtNumber(summary?.bottlenecks?.millQueue ?? 0), accent: 'amber' },
              { label: 'Jalan Rusak',      value: fmtNumber(summary?.bottlenecks?.roadIssue ?? 0), accent: 'amber' },
            ],
            note: 'Bottleneck yang tidak segera ditangani dapat menyebabkan restan TBS meningkat.',
          }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Donut */}
        <ChartCard title="Status Distribusi Trip" subtitle="Proporsi status perjalanan armada">
          <div className="flex flex-col h-72">
            <div className="flex-1 min-h-0">
              {statusChart.length > 0
                ? <DonutChart data={statusChart} height={200} innerLabel={fmtNumber(totalTrips)} innerSub="Trip" />
                : <EmptyState label="Belum ada data trip" />}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-4 border-t border-border mt-auto">
              {statusChart.map(item => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground font-medium">{item.name}</span>
                  </div>
                  <span className="font-mono font-bold text-foreground">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Right: metric cards + bar chart */}
        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: DollarSign, label: 'Total Biaya Ops',  value: fmtCurrencyShort(summary?.trips?.totalCost ?? 0),          color: 'text-emerald-500' },
              { icon: Timer,      label: 'Avg Durasi Trip',  value: `${fmtNumber(summary?.trips?.avgDurationMinutes ?? 0, 0)} mnt`, color: 'text-blue-500'   },
              { icon: AlertOctagon, label: 'Avg Waktu Delay', value: `${fmtNumber(summary?.bottlenecks?.avgDelayMinutes ?? 0, 0)} mnt`, color: 'text-red-500' },
            ].map(({ icon: Icon, label, value, color }) => (
              <Card key={label}>
                <CardContent className="p-4 flex flex-col justify-between h-full">
                  <div className={`flex items-center gap-2 text-muted-foreground mb-2`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
                  </div>
                  <div className="text-xl font-bold text-foreground">{value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <ChartCard title="Lokasi Bottleneck Teratas" subtitle="Akumulasi waktu tunggu tertinggi">
            {bnChart.length > 0
              ? <div className="pt-1 h-56"><BarChart data={bnChart} xKey="name" height={224}
                  bars={[{ key: 'delay', label: 'Delay (mnt)', color: '#ef4444' }]} /></div>
              : <div className="h-48"><EmptyState label="Tidak ada data bottleneck" /></div>}
          </ChartCard>
        </div>
      </div>

      {/* Trips table */}
      <ChartCard title={`Log Perjalanan — ${dateLabel}`}
        subtitle="Daftar perjalanan armada terbaru"
        badge={`${trips.length} Trip`} badgeVariant="blue" className="overflow-hidden">
        <div className="-mx-5 -mb-5 mt-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  {['Armada','Waktu','Rute (Asal → Tujuan)','Muatan (Ton)','Durasi','Biaya','Status'].map((h, i) => (
                    <th key={i} className={cn(
                      'px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono whitespace-nowrap',
                      i >= 3 && i <= 5 ? 'text-right' : i === 6 ? 'text-center' : ''
                    )}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {trips.map(t => (
                  <tr key={t.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                          <Truck className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-foreground font-mono text-sm">{t.vehicle?.plateNo ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs font-mono">{fmtDateTime(t.date)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-muted-foreground/50" />
                          <span className="font-medium text-foreground">{t.estate?.name ?? '—'}</span>
                        </div>
                        <span className="text-muted-foreground/40">→</span>
                        <span className="font-medium text-foreground">{t.mill?.name ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono font-bold text-foreground">
                      {t.cargoWeightTon != null ? Number(t.cargoWeightTon).toFixed(1) : '—'}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-sm text-muted-foreground">
                      {t.durationMinutes ? `${t.durationMinutes}m` : '—'}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-xs text-muted-foreground">{fmtCurrencyShort(t.transportCost)}</td>
                    <td className="px-5 py-4 text-center">
                      <Badge variant="outline" className={cn('text-[10px] font-mono gap-1', STATUS_COLOR[t.status ?? ''] ?? STATUS_COLOR.PENDING)}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                        {t.status ?? 'Unknown'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {trips.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Truck className="w-8 h-8 opacity-20" />
                        <span className="text-sm italic">Tidak ada data trip pada tanggal {format(date, 'dd MMM yyyy', { locale: idLocale })}</span>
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
