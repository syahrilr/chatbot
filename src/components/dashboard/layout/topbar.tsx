'use client'

import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/id'
import { ThemeToggle } from '@/components/theme-toggle'
import { MobileSidebar } from './sidebar'
import Link from 'next/link'
import { MessageSquareText, Bell } from 'lucide-react'

dayjs.locale('id')

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard':             { title: 'Executive Overview',      subtitle: 'Ringkasan KPI & performa bisnis'       },
  '/dashboard/estates':     { title: 'Estate & Kebun',          subtitle: 'Monitoring performa agronomi'           },
  '/dashboard/harvest':     { title: 'Data Panen TBS',          subtitle: 'Realisasi & kualitas panen harian'      },
  '/dashboard/mills':       { title: 'Pabrik Kelapa Sawit',     subtitle: 'OER, efisiensi, & mesin PKS'            },
  '/dashboard/weighbridge': { title: 'Data Timbangan',          subtitle: 'Ticket masuk & kualitas buah'           },
  '/dashboard/logistics':   { title: 'Logistik & Transportasi', subtitle: 'Trip, biaya, & bottleneck'              },
  '/dashboard/finance':     { title: 'Anggaran & Biaya',        subtitle: 'Realisasi vs anggaran per estate'       },
  '/dashboard/workforce':   { title: 'SDM & Aset',              subtitle: 'Produktivitas & utilisasi alat berat'   },
  '/dashboard/alerts':      { title: 'Alert & Monitoring',      subtitle: 'Peringatan & anomali sistem'            },
  '/dashboard/esg':         { title: 'ESG & Sustainability',    subtitle: 'Metrik lingkungan & sertifikasi RSPO'   },
}

export function Topbar() {
  const pathname      = usePathname()
  const [now, setNow] = useState(dayjs())
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const timer = setInterval(() => setNow(dayjs()), 60_000)
    return () => clearInterval(timer)
  }, [])

  const page = PAGE_TITLES[pathname] ?? { title: 'Dashboard', subtitle: '' }

  return (
    <header className="sticky top-0 z-40 flex items-center h-14 px-4 sm:px-6 bg-background/90 backdrop-blur-xl border-b border-border gap-3">

      {/* Mobile hamburger — rendered from MobileSidebar */}
      <MobileSidebar />

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-[14px] sm:text-[15px] font-extrabold tracking-tight text-foreground leading-none truncate">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="text-[10px] text-muted-foreground/60 mt-0.5 leading-none hidden sm:block truncate">
            {page.subtitle}
          </p>
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

        {/* Live indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/8 border border-emerald-500/15">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-mono">
            Live
          </span>
        </div>

        {/* Date/time — only large screens */}
        {mounted && (
          <div className="hidden xl:flex items-center px-3 py-1.5 rounded-lg bg-muted/50 border border-border">
            <span className="text-[11px] font-mono text-muted-foreground tabular-nums whitespace-nowrap">
              {now.format('ddd, DD MMM · HH:mm')}
            </span>
          </div>
        )}

        {/* Notifications */}
        <button className="relative flex items-center justify-center w-8 h-8 rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500 border border-background" />
        </button>

        <ThemeToggle />

        {/* AI Chat shortcut */}
        <Link
          href="/"
          className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-border text-[12px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-all whitespace-nowrap"
        >
          <MessageSquareText className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">AI Chat</span>
        </Link>
      </div>
    </header>
  )
}
