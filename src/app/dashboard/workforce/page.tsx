'use client'

import { useState } from 'react'
import { useWorkforceProductivity, useAssets, useEmployees } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { ProgressBar, SkeletonCard } from '@/components/dashboard/badges'
import { BarChart } from '@/components/dashboard/charts/bar-chart'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { fmtNumber, cn } from '@/lib/utils'
import type { Asset } from '@/types'
import { Users, Tractor, Briefcase, CalendarIcon } from 'lucide-react'

const STATUS_BADGE: Record<string, string> = {
  ACTIVE:      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  MAINTENANCE: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
}

export default function WorkforcePage() {
  const [date, setDate] = useState<Date>(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d
  })

  const yr  = date.getFullYear()
  const mo  = date.getMonth() + 1
  const som = new Date(yr, mo - 1, 1).toISOString().slice(0, 10)
  const eom = new Date(yr, mo, 0).toISOString().slice(0, 10)

  const { data: prodData, isLoading } = useWorkforceProductivity({ startDate: som, endDate: eom })
  const { data: assetData }           = useAssets()
  const { data: empData }             = useEmployees()

  const productivity = prodData?.data
  const assetMeta    = assetData?.meta
  const assets: Asset[] = assetData?.data ?? []
  const employees    = empData?.data ?? []
  const byRole: Record<string, number> = empData?.meta?.byRole ?? {}
  const byCat: Record<string, { total: number; active: number }> = assetData?.meta?.byCategory ?? {}

  const prodChart = (productivity?.byActivity ?? []).map((a: any) => ({
    activity: (a.activityType as string).slice(0, 15),
    output:   Number(a._sum?.outputAmount ?? 0),
  }))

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
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">SDM &amp; Aset</h2>
          <p className="text-muted-foreground text-sm mt-2">
            Monitoring produktivitas tenaga kerja dan utilisasi alat berat periode{' '}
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
        <KPICard icon="👷" label="Total Karyawan"      color="green"
          value={fmtNumber(employees.length)} unit="tenaga kerja aktif"
          detail={{
            description: 'Total karyawan aktif yang terdaftar di seluruh estate dan unit operasional.',
            rows: [
              { label: 'Total Karyawan', value: fmtNumber(employees.length), accent: 'green' },
              { label: 'Karyawan Tetap', value: fmtNumber(employees.filter((e: any) => e.employmentType === 'PERMANENT').length) },
              { label: 'Kontrak/THL',    value: fmtNumber(employees.filter((e: any) => e.employmentType !== 'PERMANENT').length) },
            ],
            note: 'Data karyawan diperbarui secara real-time dari sistem HR.',
          }}
        />
        <KPICard icon="⚡" label="Output Produktivitas" color="amber"
          value={fmtNumber(Number(productivity?.totals?.outputAmount ?? 0), 0)}
          unit={`unit kerja ${date.toLocaleDateString('id-ID', { month: 'short' })}`}
          detail={{
            description: 'Total output kerja yang dihasilkan karyawan dalam periode ini, diukur per unit aktivitas.',
            rows: [
              { label: 'Total Output',     value: fmtNumber(Number(productivity?.totals?.outputAmount ?? 0), 0), accent: 'amber' },
              { label: 'Total Man-Days',   value: fmtNumber(Number(productivity?.totals?.manDays ?? 0), 0) },
              { label: 'Output/Man-Day',   value: productivity?.totals?.manDays ? (Number(productivity.totals.outputAmount) / Number(productivity.totals.manDays)).toFixed(1) : '—' },
            ],
            note: 'Produktivitas dihitung dari total output dibagi total hari kerja efektif.',
          }}
        />
        <KPICard icon="🚜" label="Total Aset Alat"     color="blue"
          value={fmtNumber(assetMeta?.summary?.total ?? 0)} unit="unit terdaftar"
          detail={{
            description: 'Total aset alat berat dan kendaraan operasional yang terdaftar.',
            rows: [
              { label: 'Total Aset',      value: fmtNumber(assetMeta?.summary?.total ?? 0), accent: 'blue' },
              { label: 'Aktif/Operasi',   value: fmtNumber(assetMeta?.summary?.active ?? 0), accent: 'green' },
              { label: 'Maintenance',     value: fmtNumber(assetMeta?.summary?.maintenance ?? 0), accent: 'amber' },
              { label: 'Tidak Aktif',     value: fmtNumber(assetMeta?.summary?.inactive ?? 0), accent: 'red' },
            ],
            note: 'Utilisasi aset optimal apabila rasio aktif di atas 85% dari total armada.',
          }}
        />
        <KPICard icon="🔧" label="Dalam Perbaikan"     color="red"
          value={fmtNumber(assetMeta?.summary?.maintenance ?? 0)} unit="aset maintenance"
          detail={{
            description: 'Jumlah aset yang sedang dalam proses perbaikan atau maintenance rutin.',
            rows: [
              { label: 'Dalam Perbaikan', value: fmtNumber(assetMeta?.summary?.maintenance ?? 0), accent: assetMeta?.summary?.maintenance > 2 ? 'red' : 'amber' },
              { label: 'Total Aset',      value: fmtNumber(assetMeta?.summary?.total ?? 0) },
              { label: '% Maintenance',   value: assetMeta?.summary?.total ? `${((assetMeta.summary.maintenance / assetMeta.summary.total) * 100).toFixed(0)}%` : '—', accent: 'red' },
            ],
            note: 'Aset dalam maintenance yang melebihi 15% dari total perlu evaluasi jadwal perawatan.',
          }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title={`Output per Aktivitas — ${monthLabel}`}
          subtitle="Volume kerja berdasarkan kategori aktivitas">
          {prodChart.length > 0
            ? <div className="pt-2 h-80">
                <BarChart data={prodChart} xKey="activity" height={320}
                  bars={[{ key: 'output', label: 'Output', color: '#10b981' }]} />
              </div>
            : <div className="h-72 flex items-center justify-center text-muted-foreground text-sm italic">
                Belum ada data produktivitas bulan ini
              </div>}
        </ChartCard>

        <ChartCard title="Utilisasi Aset per Kategori"
          subtitle="Persentase unit aktif vs total unit terdaftar">
          <div className="flex flex-col justify-center h-72 space-y-5 px-1 overflow-y-auto">
            {Object.entries(byCat).map(([cat, d]) => {
              const pct     = (d.active / Math.max(d.total, 1)) * 100
              const variant = pct >= 85 ? 'green' : pct >= 70 ? 'amber' : 'red'
              return (
                <ProgressBar key={cat} label={cat} value={pct}
                  unit={`% (${d.active}/${d.total})`} variant={variant} />
              )
            })}
            {Object.keys(byCat).length === 0 && (
              <p className="text-center text-sm italic text-muted-foreground">Belum ada data kategori aset</p>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Asset table */}
      {assets.length > 0 && (
        <ChartCard title="Daftar Status Aset"
          subtitle={`${assetMeta?.summary?.active ?? 0} Aktif · ${assetMeta?.summary?.maintenance ?? 0} Maintenance`}
          className="overflow-hidden">
          <div className="-mx-5 -mb-5 mt-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    {['Nama Aset','Kategori','Lokasi Estate','Status','Utilisasi','Total Aktivitas'].map((h, i) => (
                      <th key={i} className={cn(
                        'px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono whitespace-nowrap',
                        i === 3 ? 'text-center' : i >= 4 ? 'text-right' : ''
                      )}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {assets.slice(0, 20).map(a => (
                    <tr key={a.id} className="hover:bg-muted/40 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-foreground">{a.name}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground gap-1">
                          <Tractor className="w-3 h-3" />{a.category ?? 'Umum'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-muted-foreground">{a.estate.name}</td>
                      <td className="px-5 py-3.5 text-center">
                        <Badge variant="outline" className={cn('text-[10px] font-mono gap-1',
                          STATUS_BADGE[a.status ?? ''] ?? 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700')}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {a.status ?? 'Unknown'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-sm text-foreground">
                        {a.utilizationRate ? `${(Number(a.utilizationRate) * 100).toFixed(0)}%` : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-sm text-muted-foreground">
                        {fmtNumber(a._count.activities)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ChartCard>
      )}

      {/* Employee roles */}
      {Object.keys(byRole).length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" /> Komposisi Karyawan
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {Object.entries(byRole).map(([role, count]) => (
              <Card key={role} className="transition-colors hover:border-primary/40 cursor-default">
                <CardContent className="p-4 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Briefcase className="w-3 h-3 text-muted-foreground shrink-0" />
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide truncate" title={role}>{role}</span>
                  </div>
                  <div className="text-2xl font-bold text-foreground">{fmtNumber(count)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
