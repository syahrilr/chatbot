'use client'

import { useState } from 'react'
import { useWorkforceProductivity, useAssets, useEmployees } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { ProgressBar, Badge, SkeletonCard } from '@/components/dashboard/badges'
import { BarChart } from '@/components/dashboard/charts/bar-chart'
import { fmtNumber } from '@/lib/utils'
import type { Asset } from '@/types'
import { Users, Tractor, Briefcase, Calendar } from 'lucide-react'

export default function WorkforcePage() {
  // 1. Inisialisasi Tanggal (Mode Bulanan)
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date()
    const offset = now.getTimezoneOffset() * 60000
    const localIso = new Date(now.getTime() - offset).toISOString().slice(0, 10)
    return localIso
  })

  // 2. Prepare Date Params (Start & End of Month)
  const dateObj = new Date(selectedDate)
  const selectedYear = dateObj.getFullYear()
  const selectedMonth = dateObj.getMonth() + 1

  // Format YYYY-MM-DD
  const startOfMonth = new Date(selectedYear, selectedMonth - 1, 1).toISOString().slice(0, 10)
  const endOfMonth = new Date(selectedYear, selectedMonth, 0).toISOString().slice(0, 10)

  // 3. Query Data
  // [FIX] Menggunakan startDate & endDate sesuai definisi tipe
  const { data: prodData, isLoading: loadingProd }  = useWorkforceProductivity({
    startDate: startOfMonth,
    endDate: endOfMonth
  })

  // Aset & Karyawan (Snapshot saat ini)
  const { data: assetData } = useAssets()
  const { data: empData }   = useEmployees()

  const productivity = prodData?.data
  const assetMeta    = assetData?.meta
  const assets: Asset[] = assetData?.data ?? []
  const employees    = empData?.data ?? []
  const byRole: Record<string, number> = empData?.meta?.byRole ?? {}

  // --- Chart Data ---
  const prodChartData = (productivity?.byActivity ?? []).map((a: any) => ({
    activity: (a.activityType as string).slice(0, 15), // Truncate label
    output:   Number(a._sum?.outputAmount ?? 0),
  }))

  const byCat: Record<string, { total: number; active: number }> = assetData?.meta?.byCategory ?? {}

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

  // Label Bulan (e.g. "Februari 2026")
  const monthLabel = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  if (loadingProd) {
    return (
      <div className="space-y-6 p-1 animate-pulse">
        <div className="grid grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="h-64 bg-slate-100 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* ── Header & Filter ────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border/40 pb-6 gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            SDM & Aset
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring produktivitas tenaga kerja dan utilitas alat berat periode <b>{monthLabel}</b>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg shadow-sm cursor-pointer hover:border-emerald-400 transition-colors group">
            <Calendar className="w-4 h-4 text-emerald-600 group-hover:text-emerald-700" />
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="text-sm font-medium text-slate-700 bg-transparent outline-none border-none cursor-pointer w-32.5"
            />
          </label>
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          icon="👷" label="Total Karyawan" color="green"
          value={fmtNumber(employees.length)} unit="tenaga kerja aktif"
        />
        <KPICard
          icon="⚡" label="Output Produktivitas" color="amber"
          value={fmtNumber(Number(productivity?.totals?.outputAmount ?? 0), 0)} unit={`unit kerja ${dateObj.toLocaleDateString('id-ID', { month: 'short' })}`}
        />
        <KPICard
          icon="🚜" label="Total Aset Alat" color="blue"
          value={fmtNumber(assetMeta?.summary?.total ?? 0)} unit="unit terdaftar"
        />
        <KPICard
          icon="🔧" label="Dalam Perbaikan" color="red"
          value={fmtNumber(assetMeta?.summary?.maintenance ?? 0)} unit="aset maintenance"
        />
      </div>

      {/* ── Charts & Utilization ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Productivity Chart */}
        <ChartCard
          title={`Output per Aktivitas: ${monthLabel}`}
          subtitle="Volume kerja berdasarkan kategori aktivitas"
        >
          {prodChartData.length > 0 ? (
            <div className="pt-4 h-70">
              <BarChart
                data={prodChartData}
                xKey="activity"
                height={260}
                bars={[{ key: 'output', label: 'Output', color: '#10b981' }]} // Emerald-500
              />
            </div>
          ) : (
            <div className="h-70 flex items-center justify-center text-slate-400 text-sm italic">
              Belum ada data produktivitas bulan ini
            </div>
          )}
        </ChartCard>

        {/* Asset Utilization Progress */}
        <ChartCard
          title="Utilisasi Aset per Kategori"
          subtitle="Persentase unit aktif (Status: Active) vs total unit"
        >
          <div className="flex flex-col justify-center h-70 space-y-6 px-2 overflow-y-auto">
            {Object.entries(byCat).map(([cat, d]) => {
              const percentage = (d.active / Math.max(d.total, 1)) * 100
              const variant = percentage >= 85 ? 'green' : percentage >= 70 ? 'amber' : 'red'

              return (
                <ProgressBar
                  key={cat}
                  label={cat}
                  value={percentage}
                  unit={`% (${d.active}/${d.total} Unit)`}
                  variant={variant}
                />
              )
            })}
            {Object.keys(byCat).length === 0 && (
              <div className="text-center text-slate-400 text-sm italic">Belum ada data kategori aset</div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* ── Asset Table ────────────────────────────────────── */}
      {assets.length > 0 && (
        <ChartCard
          title="Daftar Status Aset"
          subtitle={`${assetMeta?.summary?.active ?? 0} Aktif • ${assetMeta?.summary?.maintenance ?? 0} Maintenance`}
          className="overflow-hidden"
        >
          <div className="mt-2 -mx-6 -mb-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                  <tr>
                    <th className="px-6 py-4">Nama Aset</th>
                    <th className="px-6 py-4">Kategori</th>
                    <th className="px-6 py-4">Lokasi Estate</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-center">Utilisasi</th>
                    <th className="px-6 py-4 text-right">Total Aktivitas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {assets.slice(0, 20).map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-slate-700">{a.name}</td>
                      <td className="px-6 py-3.5 text-slate-500">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-xs font-mono">
                          <Tractor className="w-3 h-3 text-slate-400" />
                          {a.category ?? 'Umum'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">{a.estate.name}</td>
                      <td className="px-6 py-3.5 text-center">
                        <Badge
                          color={a.status === 'ACTIVE' ? 'green' : a.status === 'MAINTENANCE' ? 'red' : 'gray'}
                          dot
                        >
                          {a.status ?? 'Unknown'}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 text-center font-mono text-slate-700">
                        {a.utilizationRate ? `${(Number(a.utilizationRate) * 100).toFixed(0)}%` : '—'}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-slate-600">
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

      {/* ── Employee Role Stats ────────────────────────────── */}
      {Object.keys(byRole).length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" />
            Komposisi Karyawan
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Object.entries(byRole).map(([role, count]) => (
              <div key={role} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-emerald-200 transition-colors cursor-default">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <div className="text-xs text-slate-500 font-medium uppercase tracking-wide truncate" title={role}>
                    {role}
                  </div>
                </div>
                <div className="text-2xl font-display font-bold text-slate-800">
                  {fmtNumber(count)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
