'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import {
  MessageSquare,
  MoreHorizontal,
  Plus,
  Sidebar,
  SidebarClose,
  SquarePen,
  Trash2, X
} from 'lucide-react'
import React, { useMemo } from 'react'

export interface ChatSession {
  id: string
  title: string
  date: string
}

interface ChatSidebarProps {
  sessions: ChatSession[]
  currentSessionId: string
  onSelectSession: (id: string) => void
  onNewChat: () => void
  onDeleteSession: (id: string) => void
  isOpen: boolean
  onClose: () => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  userId: string
}

const groupSessions = (sessions: ChatSession[]) => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)
  const last7 = new Date(today); last7.setDate(today.getDate() - 7)

  const groups = [
    { label: 'Hari Ini',        items: [] as ChatSession[] },
    { label: 'Kemarin',         items: [] as ChatSession[] },
    { label: '7 Hari Terakhir', items: [] as ChatSession[] },
    { label: 'Lebih Lama',      items: [] as ChatSession[] },
  ]

  sessions.forEach(s => {
    const d = new Date(s.date)
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate())
    const t = day.getTime()
    if (t === today.getTime())          groups[0].items.push(s)
    else if (t === yesterday.getTime()) groups[1].items.push(s)
    else if (day > last7)               groups[2].items.push(s)
    else                                groups[3].items.push(s)
  })

  return groups.filter(g => g.items.length > 0)
}

/* ── Tooltip wrapper helper ── */
function Tip({
  children, label, side = 'right',
}: {
  children: React.ReactNode
  label: string
  side?: 'right' | 'bottom' | 'top'
}) {
  return (
    <TooltipProvider delayDuration={400}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side} sideOffset={8} className="text-xs font-medium px-2.5 py-1.5">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/* ── Divider ── */
const Divider = () => (
  <div className="mx-auto w-6 h-px bg-sidebar-border my-1 shrink-0" />
)

export function ChatSidebar({
  sessions, currentSessionId, onSelectSession, onNewChat,
  onDeleteSession, isOpen, onClose, isCollapsed, onToggleCollapse, userId,
}: ChatSidebarProps) {
  const grouped = useMemo(() => groupSessions(sessions), [sessions])

  const handleNewChat = () => {
    onNewChat()
    if (typeof window !== 'undefined' && window.innerWidth < 1024) onClose()
  }

  const handleSelect = (id: string) => {
    onSelectSession(id)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) onClose()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          style={{ background: 'oklch(0 0 0 / 0.35)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        />
      )}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col lg:relative lg:z-auto',
        'bg-sidebar border-r border-sidebar-border',
        'sidebar-transition will-change-[width,transform]',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'lg:w-13' : 'w-65 lg:w-65',
      )}>

        {/* ═══════════════════════════════════════
            COLLAPSED VIEW — desktop only
            Clean icon rail, like Claude's sidebar
        ═══════════════════════════════════════ */}
        <div className={cn(
          'flex-col h-full items-center py-3 gap-1',
          isCollapsed ? 'hidden lg:flex' : 'hidden',
        )}>

          {/* App icon */}
          <Tip label="Agrinas Intelligence">
            <div className="w-8 h-8 rounded-xl bg-sidebar-primary flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity mb-1">
              🌴
            </div>
          </Tip>

          <Divider />

          {/* New chat */}
          <Tip label="Obrolan Baru">
            <button
              onClick={handleNewChat}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-sidebar-primary text-white hover:opacity-90 active:scale-95 transition-all duration-150 shadow-sm"
              aria-label="Obrolan Baru"
            >
              <SquarePen className="w-4.25 h-4.25" strokeWidth={2} />
            </button>
          </Tip>

          <Divider />

          {/* Recent sessions — max 5, clean icon buttons */}
          <div className="flex flex-col gap-0.5 items-center w-full px-1.5 flex-1 min-h-0 overflow-hidden">
            {sessions.slice(0, 5).map(s => {
              const isActive = currentSessionId === s.id
              return (
                <Tip key={s.id} label={s.title || 'Percakapan Baru'}>
                  <button
                    onClick={() => handleSelect(s.id)}
                    aria-label={s.title || 'Percakapan Baru'}
                    className={cn(
                      'relative w-full h-9 rounded-xl flex items-center justify-center transition-all duration-150',
                      isActive
                        ? 'bg-(--sidebar-primary)/10 text-sidebar-primary'
                        : 'text-(--sidebar-foreground)/35 hover:bg-sidebar-accent hover:text-(--sidebar-foreground)/75',
                    )}
                  >
                    {/* Active left bar */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 bg-sidebar-primary rounded-r-full" />
                    )}
                    <MessageSquare
                      className="w-3.75 h-3.75"
                      strokeWidth={isActive ? 2.5 : 1.8}
                    />
                  </button>
                </Tip>
              )
            })}

            {/* More indicator */}
            {sessions.length > 5 && (
              <Tip label={`+${sessions.length - 5} percakapan lainnya — expand untuk lihat semua`}>
                <button
                  onClick={onToggleCollapse}
                  className="w-full h-7 flex items-center justify-center text-(--sidebar-foreground)/20 hover:text-(--sidebar-foreground)/50 transition-colors"
                >
                  <span className="text-[11px] tracking-widest font-medium leading-none">···</span>
                </button>
              </Tip>
            )}
          </div>

          {/* Bottom controls */}
          <div className="flex flex-col items-center gap-1 shrink-0">
            <Divider />

            {/* Expand sidebar */}
            <Tip label="Perluas sidebar">
              <button
                onClick={onToggleCollapse}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-(--sidebar-foreground)/30 hover:text-(--sidebar-foreground)/70 hover:bg-sidebar-accent transition-all"
                aria-label="Perluas sidebar"
              >
                <Sidebar className="w-4 h-4" />
              </button>
            </Tip>

            {/* User avatar */}
            <Tip label="Agrinas Intelligence · PRO">
              <div className="w-8 h-8 rounded-lg bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[11px] font-bold cursor-pointer hover:opacity-85 transition-opacity mt-0.5 shadow-sm">
                A
              </div>
            </Tip>
          </div>
        </div>

        {/* ═══════════════════════════════════════
            EXPANDED VIEW
        ═══════════════════════════════════════ */}
        <div className={cn(
          'flex-col h-full',
          isCollapsed ? 'hidden' : 'flex',
        )}>

          {/* ── Header ── */}
          <div className="flex items-center justify-between shrink-0 h-14 px-3 border-b border-sidebar-border">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
                🌴
              </div>
              <span className="text-sidebar-foreground font-bold text-sm tracking-tight">
                Agrinas AI
              </span>
            </div>

            <div className="flex items-center gap-0.5">
              <Tip label="Obrolan Baru" side="bottom">
                <button
                  onClick={handleNewChat}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-(--sidebar-foreground)/40 hover:text-(--sidebar-foreground)/80 hover:bg-sidebar-accent transition-all"
                >
                  <SquarePen className="w-3.5 h-3.5" />
                </button>
              </Tip>

              <Tip label="Ciutkan" side="bottom">
                <button
                  onClick={onToggleCollapse}
                  className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-(--sidebar-foreground)/40 hover:text-(--sidebar-foreground)/80 hover:bg-sidebar-accent transition-all"
                >
                  <SidebarClose className="w-3.5 h-3.5" />
                </button>
              </Tip>

              <button
                onClick={onClose}
                className="lg:hidden w-7 h-7 rounded-lg flex items-center justify-center text-(--sidebar-foreground)/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── New chat button ── */}
          <div className="px-3 pt-3 pb-2 shrink-0">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center gap-2 py-2.5 px-3.5 rounded-xl bg-sidebar-primary text-white text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
            >
              <Plus className="w-4 h-4 shrink-0" strokeWidth={2.5} />
              Obrolan Baru
            </button>
          </div>

          {/* ── Session list ── */}
          <div className="flex-1 overflow-y-auto px-2 pb-4 min-h-0 scrollbar-hide">
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center px-4">
                <div className="w-10 h-10 rounded-xl bg-sidebar-accent flex items-center justify-center mb-3">
                  <MessageSquare className="w-5 h-5 text-(--sidebar-foreground)/30" />
                </div>
                <p className="text-xs text-(--sidebar-foreground)/30 font-medium">Belum ada percakapan</p>
                <p className="text-[11px] text-(--sidebar-foreground)/20 mt-0.5">Mulai obrolan baru</p>
              </div>
            ) : (
              grouped.map((group, gi) => (
                <div key={gi} className={gi > 0 ? 'mt-5' : 'mt-1'}>
                  <div className="px-3 mb-1">
                    <span className="text-[10px] font-bold text-(--sidebar-foreground)/25 uppercase tracking-widest">
                      {group.label}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map(session => {
                      const isActive = currentSessionId === session.id
                      return (
                        <div
                          key={session.id}
                          onClick={() => handleSelect(session.id)}
                          className={cn(
                            'group relative flex items-center gap-2.5 px-3 py-2 rounded-xl cursor-pointer transition-all duration-150',
                            isActive
                              ? 'bg-sidebar-accent text-sidebar-foreground'
                              : 'text-(--sidebar-foreground)/45 hover:bg-(--sidebar-accent)/70 hover:text-(--sidebar-foreground)/80',
                          )}
                        >
                          {isActive && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 bg-sidebar-primary rounded-r-full" />
                          )}
                          <MessageSquare className={cn(
                            'w-3.5 h-3.5 shrink-0 transition-colors',
                            isActive
                              ? 'text-sidebar-primary'
                              : 'text-(--sidebar-foreground)/25 group-hover:text-(--sidebar-foreground)/50',
                          )} />
                          <span className="flex-1 text-sm truncate font-medium leading-none">
                            {session.title || 'Percakapan Baru'}
                          </span>
                          <div className={cn(
                            'shrink-0 opacity-0 group-hover:opacity-100 transition-opacity',
                            isActive && 'opacity-100',
                          )}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost" size="icon"
                                  className="h-6 w-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-(--sidebar-foreground)/40"
                                  onClick={e => e.stopPropagation()}
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-36">
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer text-xs gap-2"
                                  onClick={e => { e.stopPropagation(); onDeleteSession(session.id) }}
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* ── Footer ── */}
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
        </div>

      </aside>
    </>
  )
}
