'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { ChevronRight, MoreVertical } from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: string
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: 'Utama',
    items: [{ href: '/dashboard', label: 'Overview', icon: '◉' }],
  },
  {
    section: 'Operasional Hulu',
    items: [
      { href: '/dashboard/estates',  label: 'Estate & Kebun', icon: '🌿' },
      { href: '/dashboard/harvest',  label: 'Data Panen',     icon: '⚖️' },
    ],
  },
  {
    section: 'Operasional Hilir',
    items: [
      { href: '/dashboard/mills',       label: 'Pabrik (PKS)', icon: '🏭' },
      { href: '/dashboard/weighbridge', label: 'Timbangan',    icon: '🚛' },
    ],
  },
  {
    section: 'Rantai Pasok',
    items: [{ href: '/dashboard/logistics', label: 'Logistik', icon: '🗺️' }],
  },
  {
    section: 'Keuangan & SDM',
    items: [
      { href: '/dashboard/finance',   label: 'Anggaran & Biaya', icon: '💰' },
      { href: '/dashboard/workforce', label: 'SDM & Aset',       icon: '👷' },
    ],
  },
  {
    section: 'Monitoring',
    items: [
      { href: '/dashboard/esg',    label: 'ESG & Sustainability', icon: '🌱' },
    ],
  },
]

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname()
  const isActive = item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href)

  return (
    <Link
      href={item.href}
      className={cn(
        'group flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 mx-2 text-sm font-medium',
        isActive
          ? 'bg-linear-to-r from-emerald-50 to-white border border-emerald-100 text-emerald-700 shadow-sm'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn(
          "flex items-center justify-center w-6 h-6 rounded-lg text-sm transition-colors",
          isActive ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:shadow-sm"
        )}>
          {item.icon}
        </span>
        <span>{item.label}</span>
      </div>
      {isActive && <ChevronRight className="w-4 h-4 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />}
    </Link>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-65 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 flex flex-col z-50 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.05)]">
      {/* Logo */}
      <div className="px-6 py-8">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/30 text-white">
            🌴
          </div>
          <div>
            <div className="font-display text-base font-bold leading-none text-slate-900 tracking-tight">
              Agrinas Palma
            </div>
            <div className="text-[10px] text-slate-500 font-medium tracking-widest uppercase mt-1.5">
              Intelligence
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 space-y-6 scrollbar-thin scrollbar-thumb-slate-200">
        {NAV.map((group) => (
          <div key={group.section}>
            <div className="px-6 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              {group.section}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="shrink-0 border-t border-sidebar-border px-3 py-3">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-sidebar-accent transition-colors cursor-pointer">
              <div className="w-7 h-7 rounded-lg bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 text-white text-[11px] font-bold shadow-sm">
                A
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-(--sidebar-foreground)/80 truncate leading-none">
                  Agrinas Intelligence
                </p>
                <p className="text-[10px] text-(--sidebar-foreground)/35 truncate mt-0.5 leading-none">
                  Enterprise Platform
                </p>
              </div>
              <span className="text-[9px] font-bold bg-sidebar-primary text-white px-1.5 py-0.5 rounded-md shrink-0">
                PRO
              </span>
            </div>
          </div>
    </aside>
  )
}
