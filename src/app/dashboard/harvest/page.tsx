'use client'

import { useState } from 'react'
import { useHarvestDaily } from '@/hooks/use-dashboard'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { fmtNumber, fmtTon } from '@/lib/utils'
import { Calendar} from 'lucide-react'

export default function HarvestPage() {
  // 1. State untuk tanggal (Default: Hari ini)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  // 2. Kirim tanggal ke hook (Pastikan hook Anda menerima parameter ini)
  const { data: dailyData, isLoading } = useHarvestDaily(selectedDate)

  const harvests = dailyData?.data ?? []
  const meta     = dailyData?.meta

  // Aggregate daily totals
  const total = harvests.reduce((acc: { kg: number; bunches: number }, h: any) => ({
    kg:      acc.kg      + Number(h.tbsWeightKg ?? 0),
    bunches: acc.bunches + Number(h.bunchesTotal ?? 0),
  }), { kg: 0, bunches: 0 })

  const restan = harvests.reduce((s: number, h: any) => s + Number(h.restanTon ?? 0), 0)

  // Helper untuk mengubah tanggal input
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value)
  }

  return (
    <div className="space-y-8 p-1 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border/40 pb-6 gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Data Panen Harian
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Monitoring real-time hasil panen Tandan Buah Segar (TBS) dari seluruh blok.
          </p>
        </div>

        {/* 3. Input Tanggal Interaktif */}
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

      {/* ── Loading State ──────────────────────────────────── */}
      {isLoading ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 bg-slate-100 rounded-xl" />)}
          </div>
          <div className="h-96 bg-slate-100 rounded-xl" />
        </div>
      ) : (
        <>
          {/* ── KPI Cards ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <KPICard
              icon="⚖️" label="Total Berat TBS" color="green"
              value={fmtTon(total.kg / 1000)} unit="ton hari ini"
            />
            <KPICard
              icon="🍇" label="Janjang Panen" color="amber"
              value={fmtNumber(total.bunches)} unit="janjang"
            />
            <KPICard
              icon="⏳" label="Restan (Tertinggal)" color="red"
              value={fmtTon(restan)} unit="ton belum angkut"
            />
            <KPICard
              icon="📍" label="Cakupan Panen" color="blue"
              value={fmtNumber(meta?.total ?? 0)} unit="blok aktif"
            />
          </div>

          {/* ── Detailed Harvest Table ─────────────────────────── */}
          <ChartCard
            title={`Laporan Panen: ${new Date(selectedDate).toLocaleDateString('id-ID', { dateStyle: 'full' })}`}
            subtitle="Rincian produksi dan kualitas buah per lokasi"
            badge="Daily Data"
            badgeVariant="blue"
            className="overflow-hidden"
          >
            <div className="mt-2 -mx-6 -mb-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold font-mono">
                    <tr>
                      <th className="px-6 py-4">Lokasi (Estate / Afd)</th>
                      <th className="px-6 py-4">Kode Blok</th>
                      <th className="px-6 py-4 text-right">Janjang</th>
                      <th className="px-6 py-4 text-right">Berat (Kg)</th>
                      <th className="px-6 py-4 text-right">Restan (Ton)</th>
                      <th className="px-6 py-4 text-center w-24">Matang</th>
                      <th className="px-6 py-4 text-center w-24">Mentah</th>
                      <th className="px-6 py-4 text-center w-24">Busuk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {harvests.map((h: any) => {
                      const block  = h.block ?? {}
                      const afd    = block.afdeling ?? {}
                      const estate = afd.estate ?? {}

                      return (
                        <tr key={h.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-3.5">
                            <div className="font-semibold text-slate-700">{estate.name}</div>
                            <div className="text-xs text-slate-400 font-mono mt-0.5">AFD {afd.code}</div>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="font-mono bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-xs text-slate-600">
                              {block.code}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                            {fmtNumber(Number(h.bunchesTotal))}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-800">
                            {fmtNumber(Number(h.tbsWeightKg))}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            {Number(h.restanTon) > 0 ? (
                              <span className="inline-flex items-center gap-1 text-red-600 font-mono font-bold bg-red-50 px-2 py-0.5 rounded text-xs border border-red-100">
                                <AlertTriangle className="w-3 h-3" />
                                {Number(h.restanTon).toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-slate-300 font-mono">-</span>
                            )}
                          </td>

                          {/* Quality Columns */}
                          <td className="px-6 py-3.5 text-center font-mono text-emerald-600 bg-emerald-50/30">
                            {fmtNumber(Number(h.ripeBunches ?? 0))}
                          </td>
                          <td className="px-6 py-3.5 text-center font-mono text-amber-600 bg-amber-50/30">
                            {Number(h.unripeBunches) > 0 ? fmtNumber(Number(h.unripeBunches)) : '-'}
                          </td>
                          <td className="px-6 py-3.5 text-center font-mono text-red-600 bg-red-50/30">
                            {Number(h.rottenBunches) > 0 ? fmtNumber(Number(h.rottenBunches)) : '-'}
                          </td>
                        </tr>
                      )
                    })}
                    {harvests.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-slate-400 italic">
                          Tidak ada data panen pada tanggal {new Date(selectedDate).toLocaleDateString('id-ID')}.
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

function AlertTriangle(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
  )
}
