'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { ChevronRight, Sparkles, Menu, X } from 'lucide-react'

interface NavItem {
  href:  string
  label: string
  icon:  string
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: 'Utama',
    items: [{ href: '/dashboard', label: 'Overview', icon: '◉' }],
  },
  {
    section: 'Operasional Hulu',
    items: [
      { href: '/dashboard/estates', label: 'Estate & Kebun', icon: '🌿' },
      { href: '/dashboard/harvest', label: 'Data Panen',     icon: '⚖️' },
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
      { href: '/dashboard/esg', label: 'ESG & Sustainability', icon: '🌱' },
    ],
  },
]

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname()
  const isActive = item.href === '/dashboard'
    ? pathname === '/dashboard'
    : pathname.startsWith(item.href)

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        'group relative flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-150 mx-2',
        isActive
          ? 'bg-sidebar-accent text-sidebar-foreground'
          : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground/85',
      )}
    >
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 bg-primary rounded-r-full" />
      )}
      <div className="flex items-center gap-2.5">
        <span className={cn(
          'flex items-center justify-center w-7 h-7 rounded-lg text-base transition-all shrink-0',
          isActive
            ? 'bg-primary/12 text-primary'
            : 'bg-sidebar-accent/40 text-sidebar-foreground/40 group-hover:bg-sidebar-accent group-hover:text-sidebar-foreground/70',
        )}>
          {item.icon}
        </span>
        <span className="text-[13px] font-medium leading-none">{item.label}</span>
      </div>
      {isActive && (
        <ChevronRight className="w-3.5 h-3.5 text-primary/50 shrink-0" />
      )}
    </Link>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/30 shrink-0">
            <Sparkles className="w-4.5 h-4.5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[14px] font-extrabold leading-none text-sidebar-foreground tracking-tight">
              Agrinas Palma
            </p>
            <p className="text-[9.5px] text-sidebar-foreground/40 font-bold tracking-[0.15em] uppercase mt-1">
              Intelligence Platform
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-4 scrollbar-thin scrollbar-thumb-sidebar-border">
        {NAV.map(group => (
          <div key={group.section}>
            <div className="px-5 mb-1.5">
              <span className="text-[9.5px] font-extrabold uppercase tracking-[0.13em] text-sidebar-foreground/30 font-mono">
                {group.section}
              </span>
            </div>
            <div className="space-y-0.5">
              {group.items.map(item => (
                <NavLink key={item.href} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl hover:bg-sidebar-accent transition-colors cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 text-white text-[12px] font-extrabold shadow-sm">
            A
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-bold text-sidebar-foreground/85 truncate leading-none group-hover:text-primary transition-colors">
              Agrinas Intelligence
            </p>
            <p className="text-[10px] text-sidebar-foreground/40 mt-0.5 leading-none">Enterprise Platform</p>
          </div>
          <span className="text-[9px] font-extrabold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-md shrink-0 tracking-wide">
            PRO
          </span>
        </div>
      </div>
    </>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border flex flex-col z-50 transition-colors duration-300 lg:flex">
      <SidebarContent />
    </aside>
  )
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Close on route change
  useEffect(() => { setOpen(false) }, [pathname])

  // Lock body scroll when open
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* Hamburger trigger — shown in topbar via export */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden flex items-center justify-center w-9 h-9 rounded-xl border border-border hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        aria-label="Open menu"
      >
        <Menu className="w-4.5 h-4.5" />
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-60 bg-background/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <aside
        className={cn(
          'fixed left-0 top-0 bottom-0 z-70 w-72 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 ease-out lg:hidden',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Close button */}
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg hover:bg-sidebar-accent flex items-center justify-center text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <SidebarContent onNavigate={() => setOpen(false)} />
      </aside>
    </>
  )
}
