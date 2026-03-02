'use client'

import { useEstates, useEstateRanking } from '@/hooks/use-dashboard'
import { KPICard }   from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn, fmtNumber, fmtHa, fmtTon } from '@/lib/utils'
import { Map, MapPin, Users, Tractor, ArrowUpRight, Trophy } from 'lucide-react'

function YieldBadge({ yield: y }: { yield: string | number | null | undefined }) {
  const n = Number(y ?? 0)
  if (!y || n === 0)
    return <Badge variant="outline" className="text-[10px] font-mono text-muted-foreground">No Data</Badge>
  const [cls, label] =
    n >= 2.5 ? ['bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800', 'Excellent']    :
    n >= 2.0 ? ['bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',             'Good']         :
               ['bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',                         'Below Target']
  return (
    <Badge variant="outline" className={cn('text-[10px] font-mono gap-1', cls)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />{label}
    </Badge>
  )
}

export default function EstatesPage() {
  const { data: estatesData, isLoading: loadingEstates } = useEstates()
  const { data: rankingData, isLoading: loadingRanking } = useEstateRanking()

  const estates = estatesData?.data ?? []
  const ranking = rankingData?.data ?? []

  const totalArea      = estates.reduce((s: number, e: any) => s + Number(e.totalAreaHa), 0)
  const totalEmployees = estates.reduce((s: number, e: any) => s + Number(e._count?.employees ?? 0), 0)
  const totalAfdeling  = estates.reduce((s: number, e: any) => s + Number(e._count?.afdelings ?? 0), 0)

  if (loadingEstates || loadingRanking) return (
    <div className="space-y-6 p-1">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="h-96 bg-muted rounded-2xl animate-pulse" />
    </div>
  )

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* Header */}
      <div className="border-b border-border pb-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground leading-none">
          Estate &amp; Kebun
        </h2>
        <p className="text-muted-foreground text-sm mt-2">
          Manajemen unit operasional perkebunan kelapa sawit dan agronomi.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard icon="🌍" label="Total Luas Lahan"   color="green" value={fmtHa(totalArea)}         unit="hektar (Ha)" />
        <KPICard icon="🗺️" label="Unit Estate"         color="amber" value={estates.length}           unit="unit operasional" />
        <KPICard icon="📦" label="Total Afdeling"     color="blue"  value={fmtNumber(totalAfdeling)} unit="divisi area" />
        <KPICard icon="👥" label="Total Tenaga Kerja" color="amber" value={fmtNumber(totalEmployees)} unit="karyawan aktif" />
      </div>

      {/* Ranking table */}
      <ChartCard title="Peringkat Performa Estate" subtitle="Analisis yield per hektar bulan ini"
        badge="Top Performers" badgeVariant="green" className="overflow-hidden">
        <div className="-mx-5 -mb-5 mt-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  {['#','Kode','Nama Estate','Wilayah','Luas (Ha)','Yield (t/Ha)','Total TBS','Status'].map((h, i) => (
                    <th key={i} className={cn(
                      'px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono whitespace-nowrap',
                      i === 0 ? 'text-center w-14' : i >= 4 && i <= 6 ? 'text-right' : i === 7 ? 'text-center' : ''
                    )}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ranking.map((e: any) => (
                  <tr key={e.id} className="hover:bg-muted/40 transition-colors group">
                    <td className="px-5 py-4 text-center">
                      {e.rank <= 3
                        ? <span className={cn('inline-flex items-center justify-center w-7 h-7 rounded-full text-base',
                            e.rank === 1 ? 'bg-yellow-500/10 border border-yellow-400/30' :
                            e.rank === 2 ? 'bg-slate-400/10 border border-slate-400/30' :
                                          'bg-amber-700/10 border border-amber-600/30')}>
                            {['🥇','🥈','🥉'][e.rank - 1]}
                          </span>
                        : <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-muted text-xs font-bold text-muted-foreground">{e.rank}</span>
                      }
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">{e.code}</Badge>
                    </td>
                    <td className="px-5 py-4 font-semibold text-foreground group-hover:text-primary transition-colors whitespace-nowrap">{e.name}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-muted-foreground whitespace-nowrap">
                        <MapPin className="w-3 h-3 opacity-40 shrink-0" />
                        <span className="text-sm">{e.region ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-sm text-muted-foreground">{fmtNumber(Number(e.totalAreaHa), 0)}</td>
                    <td className="px-5 py-4 text-right">
                      <span className={cn('font-mono font-bold text-sm',
                        !e.yieldTonHa || Number(e.yieldTonHa) === 0 ? 'text-muted-foreground'
                          : Number(e.yieldTonHa) >= 2.5 ? 'text-emerald-600 dark:text-emerald-400'
                          : Number(e.yieldTonHa) >= 2.0 ? 'text-amber-600 dark:text-amber-400'
                          : 'text-red-600 dark:text-red-400')}>
                        {!e.yieldTonHa || Number(e.yieldTonHa) === 0 ? '—' : e.yieldTonHa}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-sm text-muted-foreground">
                      {e.totalWeightTon > 0 ? fmtTon(e.totalWeightTon) : '—'}
                    </td>
                    <td className="px-5 py-4 text-center"><YieldBadge yield={e.yieldTonHa} /></td>
                  </tr>
                ))}
                {ranking.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Trophy className="w-8 h-8 opacity-20" />
                        <span className="text-sm italic">Belum ada data panen bulan ini</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </ChartCard>

      {/* Estate cards grid */}
      {estates.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">Daftar Unit Estate</h3>
            <Badge variant="outline" className="font-mono text-xs text-muted-foreground">{estates.length} Unit</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {estates.map((e: any) => (
              <Card key={e.id} className="group relative overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_6px_24px_-8px_rgba(16,185,129,0.2)]">
                <div className="absolute top-0 right-0 w-28 h-28 bg-primary/3 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200">
                  <ArrowUpRight className="w-4 h-4 text-primary" />
                </div>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/15 shrink-0">
                      <Tractor className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 pr-6">
                      <h4 className="font-bold text-foreground group-hover:text-primary transition-colors truncate">{e.name}</h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground px-1.5 py-0">{e.code}</Badge>
                        <span className="text-xs text-muted-foreground truncate">{e.region?.name ?? e.region ?? '—'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
                    {[
                      { icon: Map,   label: 'Luas Area', value: fmtHa(Number(e.totalAreaHa)) },
                      { icon: Users, label: 'Karyawan',  value: fmtNumber(Number(e._count?.employees ?? 0)) },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label}>
                        <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground font-bold font-mono mb-1">
                          <Icon className="w-3 h-3" />{label}
                        </div>
                        <p className="font-mono font-bold text-foreground text-sm">{value}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
