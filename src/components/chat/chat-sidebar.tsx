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
  MessageSquare, MoreHorizontal, Plus, Sidebar,
  SidebarClose, SquarePen, Trash2, X, Sparkles,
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
  const now       = new Date()
  const today     = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)
  const last7     = new Date(today); last7.setDate(today.getDate() - 7)

  const groups = [
    { label: 'Hari Ini',        items: [] as ChatSession[] },
    { label: 'Kemarin',         items: [] as ChatSession[] },
    { label: '7 Hari Terakhir', items: [] as ChatSession[] },
    { label: 'Lebih Lama',      items: [] as ChatSession[] },
  ]

  sessions.forEach(s => {
    const d   = new Date(s.date)
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate())
    const t   = day.getTime()
    if (t === today.getTime())          groups[0].items.push(s)
    else if (t === yesterday.getTime()) groups[1].items.push(s)
    else if (day > last7)               groups[2].items.push(s)
    else                                groups[3].items.push(s)
  })

  return groups.filter(g => g.items.length > 0)
}

function Tip({ children, label, side = 'right' }: {
  children: React.ReactNode; label: string; side?: 'right' | 'bottom' | 'top'
}) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side} sideOffset={8} className="text-[11px] font-semibold px-2.5 py-1.5">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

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
          style={{ background: 'oklch(0 0 0 / 0.4)', backdropFilter: 'blur(6px)' }}
          onClick={onClose}
        />
      )}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col lg:relative lg:z-auto',
        'bg-sidebar border-r border-sidebar-border',
        'transition-[width,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width,transform]',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'lg:w-14' : 'w-64 lg:w-64',
      )}>

        {/* ══════════════════════════════════════════
            COLLAPSED RAIL — desktop only
        ══════════════════════════════════════════ */}
        <div className={cn(
          'flex-col h-full items-center py-3 gap-1',
          isCollapsed ? 'hidden lg:flex' : 'hidden',
        )}>

          {/* App icon */}
          <Tip label="Agrinas Intelligence">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center mb-1 shadow-sm shadow-primary/30 cursor-pointer">
              <Sparkles className="w-4 h-4 text-primary-foreground" strokeWidth={2.5} />
            </div>
          </Tip>

          <div className="w-6 h-px bg-sidebar-border my-1" />

          {/* New chat */}
          <Tip label="Obrolan Baru">
            <button
              onClick={handleNewChat}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 active:scale-95 transition-all duration-150"
            >
              <SquarePen className="w-4 h-4" strokeWidth={2} />
            </button>
          </Tip>

          <div className="w-6 h-px bg-sidebar-border my-1" />

          {/* Recent sessions */}
          <div className="flex flex-col gap-0.5 items-center w-full px-2 flex-1 min-h-0 overflow-hidden">
            {sessions.slice(0, 6).map(s => {
              const isActive = currentSessionId === s.id
              return (
                <Tip key={s.id} label={s.title || 'Percakapan Baru'}>
                  <button
                    onClick={() => handleSelect(s.id)}
                    className={cn(
                      'relative w-full h-9 rounded-xl flex items-center justify-center transition-all duration-150',
                      isActive
                        ? 'bg-primary/12 text-primary'
                        : 'text-sidebar-foreground/35 hover:bg-sidebar-accent hover:text-sidebar-foreground/70',
                    )}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 bg-primary rounded-r-full" />
                    )}
                    <MessageSquare className="w-3.5 h-3.5" strokeWidth={isActive ? 2.5 : 1.8} />
                  </button>
                </Tip>
              )
            })}
            {sessions.length > 6 && (
              <Tip label={`+${sessions.length - 6} percakapan lainnya`}>
                <button
                  onClick={onToggleCollapse}
                  className="w-full h-7 flex items-center justify-center text-sidebar-foreground/25 hover:text-sidebar-foreground/50 transition-colors"
                >
                  <span className="text-[11px] tracking-widest font-medium">···</span>
                </button>
              </Tip>
            )}
          </div>

          {/* Bottom */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <div className="w-6 h-px bg-sidebar-border" />
            <Tip label="Perluas sidebar">
              <button
                onClick={onToggleCollapse}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-sidebar-foreground/30 hover:text-sidebar-foreground/70 hover:bg-sidebar-accent transition-all"
              >
                <Sidebar className="w-4 h-4" />
              </button>
            </Tip>
            <Tip label="Agrinas Intelligence · PRO">
              <div className="w-8 h-8 rounded-xl bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[11px] font-extrabold cursor-pointer shadow-sm">
                A
              </div>
            </Tip>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            EXPANDED VIEW
        ══════════════════════════════════════════ */}
        <div className={cn('flex-col h-full', isCollapsed ? 'hidden' : 'flex')}>

          {/* Header */}
          <div className="flex items-center justify-between shrink-0 h-14 px-3.5 border-b border-sidebar-border">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-sm shadow-primary/30">
                <Sparkles className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={2.5} />
              </div>
              <span className="text-[13px] font-bold text-sidebar-foreground tracking-tight">Agrinas AI</span>
            </div>
            <div className="flex items-center gap-0.5">
              <Tip label="Obrolan Baru" side="bottom">
                <button
                  onClick={handleNewChat}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sidebar-foreground/40 hover:text-sidebar-foreground/80 hover:bg-sidebar-accent transition-all"
                >
                  <SquarePen className="w-3.5 h-3.5" />
                </button>
              </Tip>
              <Tip label="Ciutkan" side="bottom">
                <button
                  onClick={onToggleCollapse}
                  className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-sidebar-foreground/40 hover:text-sidebar-foreground/80 hover:bg-sidebar-accent transition-all"
                >
                  <SidebarClose className="w-3.5 h-3.5" />
                </button>
              </Tip>
              <button
                onClick={onClose}
                className="lg:hidden w-7 h-7 rounded-lg flex items-center justify-center text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* New chat CTA */}
          <div className="px-3 pt-3 pb-2 shrink-0">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center gap-2 py-2.5 px-3.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold hover:opacity-90 active:scale-[0.98] transition-all shadow-sm shadow-primary/25"
            >
              <Plus className="w-4 h-4 shrink-0" strokeWidth={2.5} />
              Obrolan Baru
            </button>
          </div>

          {/* Session list */}
          <div className="flex-1 overflow-y-auto px-2 pb-4 min-h-0 scrollbar-hide">
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-44 text-center px-4">
                <div className="w-10 h-10 rounded-2xl bg-sidebar-accent flex items-center justify-center mb-3">
                  <MessageSquare className="w-4.5 h-4.5 text-sidebar-foreground/25" />
                </div>
                <p className="text-[12px] font-semibold text-sidebar-foreground/35">Belum ada percakapan</p>
                <p className="text-[11px] text-sidebar-foreground/20 mt-0.5">Mulai obrolan baru di atas</p>
              </div>
            ) : (
              grouped.map((group, gi) => (
                <div key={gi} className={gi > 0 ? 'mt-5' : 'mt-2'}>
                  <div className="px-3 mb-1.5">
                    <span className="text-[9.5px] font-extrabold text-sidebar-foreground/25 uppercase tracking-[0.12em]">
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
                            'group relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150',
                            isActive
                              ? 'bg-sidebar-accent text-sidebar-foreground'
                              : 'text-sidebar-foreground/45 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground/80',
                          )}
                        >
                          {/* Active indicator */}
                          {isActive && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 bg-primary rounded-r-full" />
                          )}

                          <MessageSquare className={cn(
                            'w-3.5 h-3.5 shrink-0 transition-colors',
                            isActive ? 'text-primary' : 'text-sidebar-foreground/25 group-hover:text-sidebar-foreground/50',
                          )} strokeWidth={isActive ? 2.5 : 1.8} />

                          <span className="flex-1 text-[13px] truncate font-medium leading-none">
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
                                  className="h-6 w-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-sidebar-foreground/40"
                                  onClick={e => e.stopPropagation()}
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-36 rounded-xl shadow-lg">
                                <DropdownMenuItem
                                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer text-[12px] gap-2 rounded-lg"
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

          {/* Footer / user */}
          <div className="shrink-0 border-t border-sidebar-border px-3 py-3">
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sidebar-accent transition-colors cursor-pointer">
              <div className="w-7 h-7 rounded-lg bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 text-white text-[11px] font-extrabold shadow-sm">
                A
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-bold text-sidebar-foreground/80 truncate leading-none">Agrinas Intelligence</p>
                <p className="text-[10px] text-sidebar-foreground/35 mt-0.5 leading-none">Enterprise Platform</p>
              </div>
              <span className="text-[9px] font-extrabold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-md shrink-0 tracking-wide">
                PRO
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
