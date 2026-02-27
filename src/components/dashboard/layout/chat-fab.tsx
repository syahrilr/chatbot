'use client'

import Link from 'next/link'
import { Sparkles, MessageCircleQuestion } from 'lucide-react'

export function ChatFab() {
  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-2 group">

      {/* Tooltip Label (Muncul saat hover) */}
      <div className="mr-2 opacity-0 -translate-x-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none">
        <span className="bg-slate-800 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg">
          Tanya Agrinas Intelligence
        </span>
      </div>

      <Link
        href="/"
        className="relative flex items-center justify-center h-14 w-14 rounded-full bg-linear-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-600/30 ring-4 ring-white/20 transition-all duration-500 ease-out hover:scale-110 hover:shadow-2xl hover:shadow-emerald-600/50 hover:ring-white/40 active:scale-95"
      >
        {/* Efek Ping (Online Indicator) */}
        <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white"></span>
        </span>

        {/* Icon: Berganti saat hover */}
        <div className="relative h-6 w-6">
          <Sparkles
            className="absolute inset-0 h-full w-full transition-all duration-300 group-hover:opacity-0 group-hover:rotate-90 group-hover:scale-0"
            strokeWidth={2.5}
          />
          <MessageCircleQuestion
            className="absolute inset-0 h-full w-full opacity-0 -rotate-90 scale-0 transition-all duration-300 group-hover:opacity-100 group-hover:rotate-0 group-hover:scale-100"
            strokeWidth={2.5}
          />
        </div>

        {/* Efek Kilau (Shine) */}
        <div className="absolute inset-0 rounded-full bg-linear-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </Link>
    </div>
  )
}
