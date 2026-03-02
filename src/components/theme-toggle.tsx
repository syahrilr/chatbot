'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  if (!mounted) {
    return (
      <button className="size-8 rounded-full bg-muted border border-border animate-pulse" />
    )
  }

  const isDark = theme === 'dark'
  const CurrentIcon = isDark ? Moon : Sun

  return (
    <Button
      onClick={toggleTheme}
      variant={"ghost"}
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-xl',

      )}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <CurrentIcon className="size-4 transition-transform duration-300 rotate-0" strokeWidth={2} />
    </Button>
  )
}
