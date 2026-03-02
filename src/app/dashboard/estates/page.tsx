'use client'

import { useEstates, useEstateRanking } from '@/hooks/use-dashboard'
import { KPICard }      from '@/components/dashboard/kpi-card'
import { ChartCard }    from '@/components/dashboard/chart-card'
import { SkeletonCard } from '@/components/dashboard/badges'
import { Badge }        from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn, fmtNumber, fmtHa, fmtTon } from '@/lib/utils'
import {
  Map, MapPin, Users, Tractor, ArrowUpRight, Trophy,
  X, Leaf, BarChart3, TrendingUp, TrendingDown,
  Building2, Layers, ChevronRight,
} from 'lucide-react'
import { useState, useEffect } from 'react'

/* ── YieldBadge ─────────────────────────────────────── */
function YieldBadge({ yield: y }: { yield: string | number | null | undefined }) {
  const n = Number(y ?? 0)
  if (!y || n === 0)
    return <Badge variant="outline" className="text-[10px] font-mono text-muted-foreground">No Data</Badge>
  const [cls, label] =
    n >= 2.5 ? ['bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800', 'Excellent'] :
    n >= 2.0 ? ['bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800', 'Good'] :
               ['bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800', 'Below Target']
  return (
    <Badge variant="outline" className={cn('text-[10px] font-mono gap-1', cls)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />{label}
    </Badge>
  )
}

/* ── Stat tile ──────────────────────────────────────── */
function StatTile({
  label, value, sub, accent = 'emerald',
}: { label: string; value: React.ReactNode; sub?: string; accent?: string }) {
  const colors: Record<string, string> = {
    emerald: 'bg-emerald-500/8  border-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    amber:   'bg-amber-500/8   border-amber-500/15  text-amber-700  dark:text-amber-400',
    blue:    'bg-blue-500/8    border-blue-500/15   text-blue-700   dark:text-blue-400',
    violet:  'bg-violet-500/8  border-violet-500/15 text-violet-700 dark:text-violet-400',
    red:     'bg-red-500/8     border-red-500/15    text-red-700    dark:text-red-400',
  }
  return (
    <div className={cn('rounded-xl border p-3.5 space-y-1', colors[accent] || colors.emerald)}>
      <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] opacity-55">{label}</p>
      <p className="text-[22px] font-extrabold leading-none tracking-tight">{value}</p>
      {sub && <p className="text-[10.5px] opacity-50 font-medium">{sub}</p>}
    </div>
  )
}

/* ── Estate Detail Modal ────────────────────────────── */
function EstateDetailModal({
  estate,
  rankingEntry,
  onClose,
}: {
  estate: any
  rankingEntry?: any
  onClose: () => void
}) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  const yieldVal   = Number(rankingEntry?.yieldTonHa  ?? 0)
  const totalTbs   = Number(rankingEntry?.totalWeightTon ?? 0)
  const rank       = rankingEntry?.rank
  const employees  = Number(estate._count?.employees ?? 0)
  const afdelings  = Number(estate._count?.afdelings ?? 0)
  const regionName = estate.region?.name ?? estate.region ?? '—'

  const yieldAccent =
    yieldVal >= 2.5 ? 'emerald' :
    yieldVal >= 2.0 ? 'amber'   : 'red'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <style>{`
        @keyframes estateModalIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);   }
        }
        @keyframes estateBackdropIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-xs"
        style={{ animation: 'estateBackdropIn 0.2s ease' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
        style={{ animation: 'estateModalIn 0.25s cubic-bezier(0.16,1,0.3,1)' }}
      >
        {/* Header */}
        <div className="shrink-0 px-6 pt-6 pb-5 border-b border-border">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <Tractor className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-[17px] font-extrabold text-foreground leading-tight">{estate.name}</h2>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground px-1.5 py-0">
                    {estate.code}
                  </Badge>
                  <div className="flex items-center gap-1 text-[11.5px] text-muted-foreground">
                    <MapPin className="w-3 h-3 opacity-40" />{regionName}
                  </div>
                  {rank && rank <= 3 && (
                    <span className="text-base leading-none">{['🥇','🥈','🥉'][rank-1]}</span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-all shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* KPI tiles — 4 columns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatTile label="Total Luas"      value={fmtHa(Number(estate.totalAreaHa))} sub="hektar"        accent="emerald" />
            <StatTile label="Karyawan Aktif"  value={fmtNumber(employees)}              sub="tenaga kerja"  accent="blue"    />
            <StatTile label="Divisi Afdeling" value={fmtNumber(afdelings)}              sub="divisi area"   accent="violet"  />
            <StatTile label="Yield (T/Ha)"    value={yieldVal > 0 ? yieldVal.toFixed(2) : '—'} sub="bulan ini" accent={yieldAccent} />
          </div>

          {/* Two-column grid for the two detail sections */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            {/* Performa bulan ini */}
            {rankingEntry && (
              <section className="space-y-2.5">
                <SectionTitle icon={BarChart3} label="Performa Bulan Ini" />
                <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                  <DetailRow icon={Layers}     label="Total TBS"    sub="tonase masuk"      value={totalTbs > 0 ? fmtTon(totalTbs) : '—'} />
                  <DetailRow icon={Trophy}     label="Peringkat"    sub="dari semua estate" value={rank ? `#${rank}` : '—'} />
                  <DetailRow icon={TrendingUp} label="Status Yield" sub={null}              value={<YieldBadge yield={yieldVal || null} />} />
                </div>
              </section>
            )}

            {/* Info estate */}
            <section className="space-y-2.5">
              <SectionTitle icon={Building2} label="Informasi Estate" />
              <div className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                {[
                  { k: 'Kode Estate',     v: estate.code ?? '—' },
                  { k: 'Wilayah',         v: regionName },
                  { k: 'Total Lahan',     v: fmtHa(Number(estate.totalAreaHa)) },
                  { k: 'Afdeling',        v: `${fmtNumber(afdelings)} divisi` },
                  { k: 'Karyawan',        v: `${fmtNumber(employees)} orang` },
                  estate.establishedYear && { k: 'Tahun Berdiri', v: estate.establishedYear },
                  estate.manager         && { k: 'Manajer',       v: estate.manager },
                ].filter(Boolean).map((row: any) => (
                  <div key={row.k} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-[11.5px] text-muted-foreground">{row.k}</span>
                    <span className="text-[11.5px] font-semibold text-foreground text-right max-w-[55%] truncate">{row.v}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Afdeling list */}
          {Array.isArray(estate.afdelings) && estate.afdelings.length > 0 && (
            <section className="space-y-2.5">
              <SectionTitle icon={Leaf} label="Daftar Afdeling" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {estate.afdelings.map((af: any) => (
                  <div key={af.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-border bg-card">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-foreground truncate">{af.name}</p>
                      {af.code && <p className="text-[10px] text-muted-foreground font-mono">{af.code}</p>}
                    </div>
                    {af.areaHa && (
                      <span className="text-[11px] font-mono text-muted-foreground ml-2 shrink-0">{fmtHa(Number(af.areaHa))}</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-3 border-t border-border bg-muted/10 flex items-center justify-between">
          <p className="text-[10.5px] text-muted-foreground/50">
            Tekan <kbd className="px-1.5 py-0.5 rounded text-[9px] border border-border bg-muted font-mono">Esc</kbd> untuk menutup
          </p>
          <button
            onClick={onClose}
            className="text-[11.5px] font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Small helpers ──────────────────────────────────── */
function SectionTitle({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="w-3.5 h-3.5 text-primary" />
      <h3 className="text-[11px] font-extrabold text-foreground uppercase tracking-widest">{label}</h3>
    </div>
  )
}

function DetailRow({
  icon: Icon, label, sub, value,
}: { icon: React.ElementType; label: string; sub: string | null; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <div>
          <p className="text-[12px] font-semibold text-foreground leading-none">{label}</p>
          {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
      <div className="text-[13px] font-bold text-foreground tabular-nums">{value}</div>
    </div>
  )
}

/* ── Main Page ──────────────────────────────────────── */
export default function EstatesPage() {
  const { data: estatesData, isLoading: loadingEstates } = useEstates()
  const { data: rankingData, isLoading: loadingRanking } = useEstateRanking()

  const [selected, setSelected] = useState<any>(null)

  const estates = estatesData?.data ?? []
  const ranking = rankingData?.data ?? []

  const totalArea      = estates.reduce((s: number, e: any) => s + Number(e.totalAreaHa), 0)
  const totalEmployees = estates.reduce((s: number, e: any) => s + Number(e._count?.employees ?? 0), 0)
  const totalAfdeling  = estates.reduce((s: number, e: any) => s + Number(e._count?.afdelings ?? 0), 0)

  const rankingEntry = selected
    ? ranking.find((r: any) => r.id === selected.id)
    : null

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
        <KPICard icon="🌍" label="Total Luas Lahan" color="green"
          value={fmtHa(totalArea)} unit="hektar (Ha)"
          detail={{
            description: 'Total keseluruhan area lahan yang dikelola di semua unit estate.',
            rows: [
              { label: 'Jumlah Estate',  value: `${estates.length} unit` },
              { label: 'Total Area',     value: fmtHa(totalArea), accent: 'green' },
              { label: 'Rata-rata/Estate', value: fmtHa(estates.length ? totalArea / estates.length : 0) },
            ],
            note: 'Luas lahan mencakup area tanaman menghasilkan (TM) dan belum menghasilkan (TBM).',
          }}
        />
        <KPICard icon="🗺️" label="Unit Estate" color="amber"
          value={estates.length} unit="unit operasional"
          detail={{
            description: 'Jumlah unit estate yang aktif beroperasi di seluruh wilayah.',
            rows: estates.slice(0, 5).map((e: any) => ({
              label: e.name,
              value: e.region?.name ?? e.region ?? '—',
            })),
            note: estates.length > 5 ? `Menampilkan 5 dari ${estates.length} estate.` : undefined,
          }}
        />
        <KPICard icon="📦" label="Total Afdeling" color="blue"
          value={fmtNumber(totalAfdeling)} unit="divisi area"
          detail={{
            description: 'Total divisi afdeling yang ada di seluruh unit estate.',
            rows: estates.slice(0, 5).map((e: any) => ({
              label: e.name,
              value: `${fmtNumber(Number(e._count?.afdelings ?? 0))} div`,
              accent: 'blue' as const,
            })),
            note: 'Setiap afdeling mengelola area tanam dan tim panen secara mandiri.',
          }}
        />
        <KPICard icon="👥" label="Total Tenaga Kerja" color="amber"
          value={fmtNumber(totalEmployees)} unit="karyawan aktif"
          detail={{
            description: 'Total tenaga kerja aktif yang terdaftar di seluruh unit estate.',
            rows: estates.slice(0, 5).map((e: any) => ({
              label: e.name,
              value: `${fmtNumber(Number(e._count?.employees ?? 0))} org`,
            })),
            note: 'Termasuk karyawan tetap, kontrak, dan tenaga harian lepas (THL).',
          }}
        />
      </div>

      {/* Ranking table — rows clickable */}
      <ChartCard
        title="Peringkat Performa Estate"
        subtitle="Klik baris untuk melihat detail · Analisis yield per hektar bulan ini"
        badge="Top Performers"
        badgeVariant="green"
        className="overflow-hidden"
      >
        <div className="-mx-5 -mb-5 mt-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  {['#','Kode','Nama Estate','Wilayah','Luas (Ha)','Yield (t/Ha)','Total TBS','Status'].map((h, i) => (
                    <th key={i} className={cn(
                      'px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono whitespace-nowrap',
                      i === 0 ? 'text-center w-14' : i >= 4 && i <= 6 ? 'text-right' : i === 7 ? 'text-center' : '',
                    )}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ranking.map((e: any) => {
                  const estate   = estates.find((es: any) => es.id === e.id)
                  const isActive = selected?.id === e.id
                  return (
                    <tr
                      key={e.id}
                      onClick={() => estate && setSelected(estate)}
                      className={cn(
                        'transition-colors group cursor-pointer',
                        isActive ? 'bg-primary/5' : 'hover:bg-muted/40',
                      )}
                    >
                      <td className="px-5 py-4 text-center">
                        {e.rank <= 3
                          ? <span className={cn('inline-flex items-center justify-center w-7 h-7 rounded-full text-base',
                              e.rank === 1 ? 'bg-yellow-500/10 border border-yellow-400/30' :
                              e.rank === 2 ? 'bg-slate-400/10  border border-slate-400/30'  :
                                            'bg-amber-700/10  border border-amber-600/30')}>
                              {['🥇','🥈','🥉'][e.rank - 1]}
                            </span>
                          : <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-muted text-xs font-bold text-muted-foreground">{e.rank}</span>
                        }
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">{e.code}</Badge>
                      </td>
                      <td className="px-5 py-4 font-semibold text-foreground group-hover:text-primary transition-colors whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {e.name}
                          <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-50 transition-opacity text-primary" />
                        </div>
                      </td>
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
                  )
                })}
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

      {/* Estate cards grid — clickable */}
      {estates.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground">Daftar Unit Estate</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Klik card untuk melihat detail</p>
            </div>
            <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
              {estates.length} Unit
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {estates.map((e: any) => {
              const isActive = selected?.id === e.id
              return (
                <Card
                  key={e.id}
                  onClick={() => setSelected(e)}
                  className={cn(
                    'group relative overflow-hidden cursor-pointer transition-all duration-200',
                    isActive
                      ? 'border-primary/40 shadow-[0_8px_28px_-8px_rgba(16,185,129,0.3)] -translate-y-0.5'
                      : 'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_8px_28px_-8px_rgba(16,185,129,0.18)]',
                  )}
                >
                  {/* Active top bar */}
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-linear-to-r from-emerald-500 to-emerald-400 rounded-t-2xl" />
                  )}

                  {/* Ambient orb */}
                  <div className="absolute top-0 right-0 w-28 h-28 bg-primary/3 rounded-full blur-2xl pointer-events-none" />

                  {/* Arrow indicator */}
                  <div className={cn(
                    'absolute top-4 right-4 transition-all duration-200',
                    isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0',
                  )}>
                    <ArrowUpRight className="w-4 h-4 text-primary" />
                  </div>

                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-5">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-colors',
                        isActive
                          ? 'bg-primary/15 text-primary border-primary/30'
                          : 'bg-primary/10 text-primary border-primary/15',
                      )}>
                        <Tractor className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 pr-6">
                        <h4 className={cn(
                          'font-bold truncate transition-colors',
                          isActive ? 'text-primary' : 'text-foreground group-hover:text-primary',
                        )}>
                          {e.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground px-1.5 py-0">
                            {e.code}
                          </Badge>
                          <span className="text-xs text-muted-foreground truncate">
                            {e.region?.name ?? e.region ?? '—'}
                          </span>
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

                    {/* Lihat detail hint */}
                    <div className={cn(
                      'mt-3.5 pt-3 border-t border-border flex items-center justify-between transition-opacity duration-200',
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                    )}>
                      <span className="text-[11px] text-primary font-semibold">
                        {isActive ? 'Detail terbuka' : 'Lihat detail'}
                      </span>
                      <ChevronRight className={cn(
                        'w-3.5 h-3.5 text-primary transition-transform',
                        isActive && 'rotate-90',
                      )} />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Detail modal popup */}
      {selected && (
        <EstateDetailModal
          estate={selected}
          rankingEntry={rankingEntry}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
