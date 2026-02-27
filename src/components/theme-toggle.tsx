'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Sun, Moon, Monitor, Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const themes = [
  { value: 'light',  label: 'Light',  Icon: Sun },
  { value: 'dark',   label: 'Dark',   Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
]

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => { setMounted(true) }, [])
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest('[data-theme-toggle]')) setOpen(false)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [open])

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-xl bg-muted border border-border animate-pulse" />
    )
  }

  const current = themes.find(t => t.value === theme) ?? themes[0]
  const CurrentIcon = current.Icon

  return (
    <div className="relative" data-theme-toggle>
      <button
        onClick={() => setOpen(o => !o)}
        className={cn(
          'flex items-center gap-2 h-9 px-3 rounded-xl border transition-all duration-150 text-sm font-medium',
          'bg-card text-foreground border-border',
          'hover:bg-muted hover:border-border/80',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          open && 'bg-muted border-border/80'
        )}
        aria-label="Switch theme"
        aria-expanded={open}
      >
        <CurrentIcon className="w-4 h-4 text-muted-foreground" strokeWidth={1.8} />
        <span className="hidden sm:block text-xs text-muted-foreground">{current.label}</span>
        <ChevronDown className={cn('w-3 h-3 text-muted-foreground/60 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-36 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50 animate-scale-in origin-top-right">
          {themes.map(({ value, label, Icon }) => (
            <button
              key={value}
              onClick={() => { setTheme(value); setOpen(false) }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors',
                theme === value
                  ? 'bg-accent text-accent-foreground font-medium'
                  : 'text-foreground hover:bg-muted'
              )}
            >
              <Icon className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.8} />
              <span className="flex-1 text-left text-xs">{label}</span>
              {theme === value && <Check className="w-3 h-3 text-primary" strokeWidth={2.5} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
