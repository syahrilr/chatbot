'use client'

import { useEstates, useEstateRanking } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { Badge, SkeletonTable, SkeletonCard } from '@/components/dashboard/badges'
import { fmtNumber, fmtHa, fmtTon } from '@/lib/utils'
import type { EstateRanking } from '@/types'
import { Map, MapPin, Layers, Users, Tractor, ArrowUpRight } from 'lucide-react'

// Helper Badge untuk Yield
function YieldBadge({ yield: y }: { yield: string | number }) {
  const n = Number(y)
  const color = n >= 2.5 ? 'green' : n >= 2.0 ? 'amber' : 'red'
  const label = n >= 2.5 ? 'Excellent' : n >= 2.0 ? 'Good' : 'Below Target'
  return <Badge color={color} dot>{label}</Badge>
}

export default function EstatesPage() {
  const { data: estatesData, isLoading: loadingEstates } = useEstates()
  const { data: rankingData, isLoading: loadingRanking } = useEstateRanking()

  const estates = estatesData?.data ?? []
  // Pastikan type 'region' di EstateRanking disesuaikan (string, bukan object)
  const ranking = rankingData?.data ?? []

  // Aggregations
  const totalArea      = estates.reduce((s: number, e: any) => s + Number(e.totalAreaHa), 0)
  const totalEmployees = estates.reduce((s: number, e: any) => s + Number(e._count?.employees ?? 0), 0)
  const totalAfdeling  = estates.reduce((s: number, e: any) => s + Number(e._count?.afdelings ?? 0), 0)

  if (loadingEstates && loadingRanking) {
    return (
      <div className="space-y-6 p-1 animate-pulse">
        <div className="grid grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="h-96 bg-slate-100 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="border-b border-border/40 pb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Estate & Kebun
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Manajemen unit operasional perkebunan kelapa sawit dan agronomi.
        </p>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          icon="🌍" label="Total Luas Lahan" color="green"
          value={fmtHa(totalArea)} unit="hektar (Ha)"
        />
        <KPICard
          icon="🗺️" label="Unit Estate" color="amber"
          value={estates.length} unit="unit operasional"
        />
        <KPICard
          icon="📦" label="Total Afdeling" color="blue"
          value={fmtNumber(totalAfdeling)} unit="divisi area"
        />
        <KPICard
          icon="👥" label="Total Tenaga Kerja" color="gold"
          value={fmtNumber(totalEmployees)} unit="karyawan aktif"
        />
      </div>

      {/* ── Ranking Table ──────────────────────────────────── */}
      <ChartCard
        title="Peringkat Performa Estate"
        subtitle="Analisis yield per hektar bulan ini"
        badge="Top Performers"
        badgeVariant="green"
        className="overflow-hidden"
      >
        {loadingRanking ? (
          <SkeletonTable rows={6} />
        ) : (
          <div className="mt-2 -mx-6 -mb-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                  <tr>
                    <th className="px-6 py-4 w-16 text-center">#</th>
                    <th className="px-6 py-4">Kode</th>
                    <th className="px-6 py-4">Nama Estate</th>
                    <th className="px-6 py-4">Wilayah (Region)</th>
                    <th className="px-6 py-4 text-right">Luas (Ha)</th>
                    <th className="px-6 py-4 text-right">Yield (Ton/Ha)</th>
                    <th className="px-6 py-4 text-right">Total TBS</th>
                    <th className="px-6 py-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {ranking.map((e: any) => (
                    <tr key={e.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 text-center">
                        <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                          e.rank <= 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {e.rank}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-slate-500 text-xs bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                          {e.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700 group-hover:text-emerald-700 transition-colors">
                        {e.name}
                      </td>
                      <td className="px-6 py-4 text-slate-500 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-300" />
                        {/* [FIX] Gunakan e.region langsung karena API mengembalikannya sebagai string */}
                        {e.region}
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600 font-mono">
                        {fmtNumber(Number(e.totalAreaHa), 0)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-mono font-bold ${
                          Number(e.yieldTonHa) >= 2.5 ? 'text-emerald-600' :
                          Number(e.yieldTonHa) >= 2.0 ? 'text-amber-600' : 'text-red-600'
                        }`}>
                          {e.yieldTonHa}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600 font-mono">
                        {fmtTon(e.totalWeightTon)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <YieldBadge yield={e.yieldTonHa} />
                      </td>
                    </tr>
                  ))}
                  {ranking.length === 0 && (
                    <tr><td colSpan={8} className="text-center text-slate-400 py-12 italic">Belum ada data panen bulan ini</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </ChartCard>

      {/* ── All Estates Grid ───────────────────────────────── */}
      {!loadingEstates && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Daftar Unit Estate</h3>
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{estates.length} Unit</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {estates.map((e: any) => (
              <div
                key={e.id}
                className="group relative bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-emerald-200 transition-all duration-300 cursor-pointer"
              >
                <div className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight className="w-5 h-5 text-emerald-500" />
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                    <Tractor className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">{e.name}</h4>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="font-mono bg-slate-100 px-1 rounded text-slate-600">{e.code}</span>
                      <span>•</span>
                      {/* [FIX] Grid menggunakan API /estates, di mana region adalah Object */}
                      <span>{e.region?.name ?? e.region ?? '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      <Map className="w-3 h-3" /> Luas Area
                    </div>
                    <div className="font-mono font-semibold text-slate-700 text-sm">
                      {fmtHa(Number(e.totalAreaHa))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      <Users className="w-3 h-3" /> Karyawan
                    </div>
                    <div className="font-mono font-semibold text-slate-700 text-sm">
                      {fmtNumber(Number(e._count?.employees ?? 0))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
