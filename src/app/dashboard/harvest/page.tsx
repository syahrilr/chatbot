'use client'

import { useState } from 'react'
import { useHarvestDaily } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { fmtNumber, fmtTon } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { CalendarIcon, AlertTriangle, Sprout } from 'lucide-react'

export default function HarvestPage() {
  const [date, setDate] = useState<Date>(new Date())
  const selectedDate    = format(date, 'yyyy-MM-dd')

  const { data: dailyData, isLoading } = useHarvestDaily(selectedDate)

  const harvests = dailyData?.data ?? []
  const meta     = dailyData?.meta

  const total  = harvests.reduce((acc: { kg: number; bunches: number }, h: any) => ({
    kg:      acc.kg      + Number(h.tbsWeightKg ?? 0),
    bunches: acc.bunches + Number(h.bunchesTotal ?? 0),
  }), { kg: 0, bunches: 0 })

  const restan = harvests.reduce((s: number, h: any) => s + Number(h.restanTon ?? 0), 0)

  const dateLabel = format(date, 'EEEE, dd MMMM yyyy', { locale: idLocale })

  return (
    <div className="space-y-8 p-1 animate-fade-in text-foreground">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border pb-6 gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">Data Panen Harian</h2>
          <p className="text-muted-foreground text-sm mt-2">
            Monitoring real-time hasil panen TBS dari seluruh blok.
          </p>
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

      {/* Loading */}
      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
          <div className="h-96 bg-muted rounded-xl animate-pulse" />
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <KPICard icon="⚖️" label="Total Berat TBS"     color="green"
              value={fmtTon(total.kg / 1000)} unit="ton hari ini"
              detail={{
                description: 'Total berat tandan buah segar yang dipanen hari ini dari semua blok aktif.',
                rows: [
                  { label: 'Total Berat (ton)', value: fmtTon(total.kg / 1000), accent: 'green' },
                  { label: 'Total Janjang',     value: fmtNumber(total.bunches) },
                  { label: 'Avg Berat/Janjang', value: total.bunches > 0 ? `${((total.kg / 1000) / total.bunches * 1000).toFixed(1)} kg` : '—' },
                ],
                note: 'Berat TBS diukur dari hasil timbangan di TPH sebelum pengiriman ke PKS.',
              }}
            />
            <KPICard icon="🍇" label="Janjang Panen"       color="amber"
              value={fmtNumber(total.bunches)} unit="janjang"
              detail={{
                description: 'Total janjang buah yang berhasil dipanen dan dikumpulkan di TPH hari ini.',
                rows: [
                  { label: 'Total Janjang',     value: fmtNumber(total.bunches), accent: 'amber' },
                  { label: 'Blok Aktif Panen',  value: fmtNumber(meta?.total ?? 0) },
                  { label: 'Avg Janjang/Blok',  value: meta?.total ? fmtNumber(Math.round(total.bunches / meta.total)) : '—' },
                ],
                note: 'Jumlah janjang direkap dari laporan mandor setiap blok yang aktif panen.',
              }}
            />
            <KPICard icon="⏳" label="Restan (Tertinggal)" color="red"
              value={fmtTon(restan)} unit="ton belum angkut"
              detail={{
                description: 'Restan adalah TBS yang sudah dipanen tetapi belum diangkut ke PKS.',
                rows: [
                  { label: 'Restan (ton)',   value: fmtTon(restan), accent: restan > 10 ? 'red' : 'green' },
                  { label: 'Status',         value: restan > 10 ? 'Perlu Tindakan' : 'Normal', accent: restan > 10 ? 'red' : 'green' },
                ],
                note: 'TBS yang tertinggal lebih dari 24 jam dapat menurunkan kualitas dan OER di PKS.',
              }}
            />
            <KPICard icon="📍" label="Cakupan Panen"       color="blue"
              value={fmtNumber(meta?.total ?? 0)} unit="blok aktif"
              detail={{
                description: 'Jumlah blok afdeling yang aktif melaksanakan panen hari ini.',
                rows: [
                  { label: 'Blok Aktif',  value: fmtNumber(meta?.total ?? 0), accent: 'blue' },
                  { label: 'Total Blok',  value: fmtNumber(meta?.allBlocks ?? (meta?.total ?? 0)) },
                ],
                note: 'Cakupan panen mencerminkan rasio blok yang aktif terhadap total blok yang dijadwalkan.',
              }}
            />
          </div>

          {/* Restan alert */}
          {restan > 0 && (
            <div className="flex items-start gap-3 p-4 bg-amber-500/8 border border-amber-500/20 rounded-xl">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">Restan TBS Terdeteksi</p>
                <p className="text-xs text-amber-600/80 dark:text-amber-500/80 mt-0.5">
                  Terdapat <strong>{fmtTon(restan)} ton</strong> TBS yang belum terangkut pada {dateLabel}. Segera lakukan tindakan pengangkutan.
                </p>
              </div>
            </div>
          )}

          {/* Table */}
          <ChartCard title={`Laporan Panen — ${dateLabel}`}
            subtitle="Rincian produksi dan kualitas buah per lokasi"
            badge="Daily Data" badgeVariant="blue" className="overflow-hidden">
            <div className="-mx-5 -mb-5 mt-2">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      {['Lokasi (Estate / Afd)','Kode Blok','Janjang','Berat (Kg)','Restan (Ton)','Matang','Mentah','Busuk'].map((h, i) => (
                        <th key={i} className={`px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono
                          ${i >= 2 && i <= 4 ? 'text-right' : i >= 5 ? 'text-center w-24' : ''}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {harvests.map((h: any) => {
                      const block  = h.block ?? {}
                      const afd    = block.afdeling ?? {}
                      const estate = afd.estate ?? {}
                      return (
                        <tr key={h.id} className="hover:bg-muted/40 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-foreground text-sm">{estate.name}</div>
                            <div className="text-[10px] text-muted-foreground font-mono mt-0.5">AFD {afd.code}</div>
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">{block.code}</Badge>
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono text-sm text-muted-foreground">{fmtNumber(Number(h.bunchesTotal))}</td>
                          <td className="px-5 py-3.5 text-right font-mono font-bold text-foreground">{fmtNumber(Number(h.tbsWeightKg))}</td>
                          <td className="px-5 py-3.5 text-right">
                            {Number(h.restanTon) > 0
                              ? <span className="inline-flex items-center gap-1 text-red-500 font-mono font-bold bg-red-500/10 px-2 py-0.5 rounded text-xs border border-red-500/20">
                                  <AlertTriangle className="w-3 h-3" />{Number(h.restanTon).toFixed(1)}
                                </span>
                              : <span className="text-muted-foreground/40 font-mono text-sm">—</span>}
                          </td>
                          {/* Quality cells */}
                          <QualityCell value={Number(h.ripeBunches ?? 0)} color="emerald" alwaysShow />
                          <QualityCell value={Number(h.unripeBunches ?? 0)} color="amber" />
                          <QualityCell value={Number(h.rottenBunches ?? 0)} color="red" />
                        </tr>
                      )
                    })}
                    {harvests.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Sprout className="w-8 h-8 opacity-20" />
                            <span className="text-sm italic">Tidak ada data panen pada tanggal {format(date, 'dd MMM yyyy', { locale: idLocale })}</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </ChartCard>
        </>
      )}
    </div>
  )
}

function QualityCell({ value, color, alwaysShow = false }: {
  value: number; color: 'emerald' | 'amber' | 'red'; alwaysShow?: boolean
}) {
  const cfg = {
    emerald: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/8',
    amber:   'text-amber-600 dark:text-amber-400 bg-amber-500/8',
    red:     'text-red-600 dark:text-red-400 bg-red-500/8',
  }[color]

  if (!alwaysShow && value === 0)
    return <td className="px-5 py-3.5 text-center font-mono text-muted-foreground/40 text-sm">—</td>

  return (
    <td className={`px-5 py-3.5 text-center font-mono font-semibold text-sm ${cfg}`}>
      {fmtNumber(value)}
    </td>
  )
}
