'use client'

import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/id'
import { ThemeToggle } from '@/components/theme-toggle'

dayjs.locale('id')

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':             'Dashboard Overview',
  '/dashboard/estates':     'Estate & Kebun',
  '/dashboard/harvest':     'Data Panen TBS',
  '/dashboard/mills':       'Pabrik Kelapa Sawit (PKS)',
  '/dashboard/weighbridge': 'Data Timbangan',
  '/dashboard/logistics':   'Logistik & Transportasi',
  '/dashboard/finance':     'Anggaran & Biaya',
  '/dashboard/workforce':   'SDM & Aset',
  '/dashboard/alerts':      'Alert & Monitoring',
  '/dashboard/esg':         'ESG & Sustainability',
}

export function Topbar() {
  const pathname      = usePathname()
  const [now, setNow] = useState(dayjs())

  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), 60_000)
    return () => clearInterval(timer)
  }, [])

  const title = PAGE_TITLES[pathname] ?? 'Dashboard'

  return (
    <header className="sticky top-0 z-40 h-15 px-8 flex items-center gap-4 bg-bg/85 backdrop-blur-xl border-b border-border">
      <h1 className="font-display text-xl font-bold flex-1 tracking-tight">{title}</h1>
      <ThemeToggle />

      <span className="live-dot text-brand-green text-[11px] font-mono-custom">LIVE</span>

      <span className="text-text-3 text-xs font-mono-custom hidden md:block">
        {now.format('dddd, DD MMM YYYY — HH:mm')}
      </span>
    </header>
  )
}
