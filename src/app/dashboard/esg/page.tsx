'use client'

import { useState } from 'react'
import { useEsgMetrics } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { AreaChart } from '@/components/dashboard/charts/line-chart'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { fmtNumber, fmtMonthYear, cn } from '@/lib/utils'
import type { EsgMetric } from '@/types'
import { Leaf, CalendarIcon, AlertTriangle, CheckCircle2 } from 'lucide-react'

const RISK_BADGE: Record<string, string> = {
  HIGH:   'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  LOW:    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
}

export default function EsgPage() {
  const [date, setDate] = useState<Date>(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d
  })

  const endDate   = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().slice(0, 10)
  const startDate = new Date(date.getFullYear(), date.getMonth() - 11, 1).toISOString().slice(0, 10)

  const { data, isLoading } = useEsgMetrics({ startDate, endDate })

  const grouped: Record<string, EsgMetric[]> = data?.data ?? {}
  const raw: EsgMetric[]                     = data?.raw  ?? []

  const rspoMetrics    = grouped['rspo_certified_pct'] ?? []
  const latestRspoVal  = Number(rspoMetrics[0]?.value ?? 0)
  const prevRspoVal    = Number(rspoMetrics[1]?.value ?? 0)
  const rspoTrend      = prevRspoVal > 0 ? ((latestRspoVal - prevRspoVal) / prevRspoVal) * 100 : 0

  const waterMetrics   = grouped['water_level_cm'] ?? []
  const latestWaterVal = Number(waterMetrics[0]?.value ?? 0)

  const currentMonth   = format(date, 'yyyy-MM')
  const monthMetrics   = raw.filter(m => m.date.startsWith(currentMonth))
  const riskCounts     = monthMetrics.reduce<Record<string, number>>((acc, m) => {
    if (m.riskLevel) acc[m.riskLevel] = (acc[m.riskLevel] ?? 0) + 1
    return acc
  }, {})

  const rspoChart  = [...rspoMetrics].reverse().map(m => ({ label: fmtMonthYear(m.date), value: Number(m.value) }))
  const waterChart = [...waterMetrics].reverse().map(m => ({ label: fmtMonthYear(m.date), value: Number(m.value) }))

  const monthLabel = date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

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
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">ESG &amp; Sustainability</h2>
          <p className="text-muted-foreground text-sm mt-2">
            Monitoring kepatuhan lingkungan, sosial, dan tata kelola periode{' '}
            <strong className="text-foreground">{monthLabel}</strong>.
          </p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2 h-9 px-3 text-sm font-medium">
              <CalendarIcon className="w-4 h-4 text-primary shrink-0" />
              {format(date, 'MMM yyyy', { locale: idLocale })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="single" selected={date} onSelect={d => d && setDate(d)} locale={idLocale} initialFocus />
          </PopoverContent>
        </Popover>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard icon="🌱" label="TBS Certified RSPO" color="green"
          value={`${latestRspoVal.toFixed(1)}%`} unit="dari total volume"
          trend={rspoTrend} trendLabel="vs bulan lalu"
          detail={{
            description: 'Persentase TBS yang memiliki sertifikasi RSPO (Roundtable on Sustainable Palm Oil).',
            rows: [
              { label: 'RSPO Certified',   value: `${latestRspoVal.toFixed(1)}%`, accent: latestRspoVal >= 80 ? 'green' : latestRspoVal >= 50 ? 'amber' : 'red' },
              { label: 'Target',           value: '100%', accent: 'blue' },
              { label: 'Gap ke Target',    value: `${(100 - latestRspoVal).toFixed(1)}%`, accent: latestRspoVal >= 80 ? 'amber' : 'red' },
            ],
            note: 'Sertifikasi RSPO diperlukan untuk akses pasar CPO premium di Eropa dan Asia.',
          }}
        />
        <KPICard icon="💧" label="Avg Water Level" color={latestWaterVal < -40 ? 'red' : 'blue'}
          value={`${latestWaterVal.toFixed(0)} cm`} unit="target > -40cm (Gambut)"
          detail={{
            description: 'Rata-rata muka air di lahan gambut. Level air yang terlalu rendah meningkatkan risiko kebakaran.',
            rows: [
              { label: 'Muka Air Saat Ini', value: `${latestWaterVal.toFixed(0)} cm`, accent: latestWaterVal < -40 ? 'red' : 'green' },
              { label: 'Batas Aman',        value: '> -40 cm', accent: 'blue' },
              { label: 'Status',            value: latestWaterVal < -40 ? 'Kritis 🚨' : 'Aman ✅', accent: latestWaterVal < -40 ? 'red' : 'green' },
            ],
            note: 'Peraturan gambut mengharuskan muka air minimal -40 cm dari permukaan lahan.',
          }}
        />
        <KPICard icon="⚠️" label="High Risk Metrics" color="red"
          value={fmtNumber(riskCounts['HIGH'] ?? 0)}
          unit={`insiden ${date.toLocaleDateString('id-ID', { month: 'short' })}`}
          detail={{
            description: 'Jumlah indikator ESG yang masuk kategori risiko tinggi bulan ini.',
            rows: [
              { label: 'High Risk',  value: fmtNumber(riskCounts['HIGH']   ?? 0), accent: 'red'   },
              { label: 'Medium',     value: fmtNumber(riskCounts['MEDIUM'] ?? 0), accent: 'amber' },
              { label: 'Low Risk',   value: fmtNumber(riskCounts['LOW']    ?? 0), accent: 'green' },
            ],
            note: 'Indikator high risk memerlukan tindakan korektif segera dari manajemen.',
          }}
        />
        <KPICard icon="✅" label="Compliant Metrics" color="green"
          value={fmtNumber(riskCounts['LOW'] ?? 0)} unit="indikator aman"
          detail={{
            description: 'Jumlah indikator ESG yang memenuhi standar dan dinyatakan aman (low risk).',
            rows: [
              { label: 'Compliant (Low)',  value: fmtNumber(riskCounts['LOW']    ?? 0), accent: 'green' },
              { label: 'Medium Risk',      value: fmtNumber(riskCounts['MEDIUM'] ?? 0), accent: 'amber' },
              { label: 'High Risk',        value: fmtNumber(riskCounts['HIGH']   ?? 0), accent: 'red'   },
              { label: 'Total Indikator',  value: fmtNumber(Object.values(riskCounts).reduce((a: number, b: any) => a + Number(b), 0)) },
            ],
            note: 'Target: semua indikator berada di kategori low risk untuk mempertahankan sertifikasi.',
          }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Tren Sertifikasi RSPO (12 Bulan)"
          subtitle="Persentase volume TBS bersertifikat"
          badge="Target: 100%" badgeVariant="green">
          <div className="pt-2 h-80">
            {rspoChart.length > 0
              ? <AreaChart data={rspoChart} xKey="label" height={320} fillOpacity={0.18}
                  areas={[{ key: 'value', label: 'RSPO Certified %', color: '#10b981' }]} />
              : <EmptyState label="Tidak ada data tren" />}
          </div>
        </ChartCard>

        <ChartCard title="Monitoring Tinggi Muka Air"
          subtitle="Rata-rata water level lahan gambut (cm)"
          badge="Kritis: < -40cm" badgeVariant="blue">
          <div className="pt-2 h-80">
            {waterChart.length > 0
              ? <AreaChart data={waterChart} xKey="label" height={320} fillOpacity={0.15}
                  areas={[{ key: 'value', label: 'Water Level (cm)', color: '#0ea5e9' }]} />
              : <EmptyState label="Tidak ada data tren" />}
          </div>
        </ChartCard>
      </div>

      {/* Detail table */}
      <ChartCard title={`Laporan Detail Metrik ESG — ${monthLabel}`}
        subtitle="Log pengukuran indikator keberlanjutan terbaru" className="overflow-hidden">
        <div className="-mx-5 -mb-5 mt-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  {['Metrik Indikator','Unit Bisnis (PKS)','Nilai Aktual','Satuan','Tingkat Risiko','Tanggal Catat'].map((h, i) => (
                    <th key={i} className={cn(
                      'px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono whitespace-nowrap',
                      i === 2 ? 'text-right' : i === 4 ? 'text-center' : i === 5 ? 'text-right' : ''
                    )}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {raw.slice(0, 30).map(m => (
                  <tr key={m.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        {m.riskLevel === 'HIGH'
                          ? <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          : <Leaf className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />}
                        <span className="font-medium text-foreground capitalize">
                          {m.metric.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{m.mill?.name ?? '—'}</td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-foreground">
                      {Number(m.value).toLocaleString('id-ID', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{m.unit}</td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge variant="outline" className={cn('text-[10px] font-mono gap-1', RISK_BADGE[m.riskLevel ?? ''] ?? RISK_BADGE.LOW)}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                        {m.riskLevel ?? 'UNKNOWN'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-muted-foreground">
                      {fmtMonthYear(m.date)}
                    </td>
                  </tr>
                ))}
                {raw.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <CheckCircle2 className="w-8 h-8 opacity-20" />
                        <span className="text-sm italic">Belum ada data metrik ESG pada periode ini.</span>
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
