'use client'

import React, { useRef, useEffect, useState } from 'react'
import { Send, Loader2, Paperclip, Mic } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSubmit: (message: string) => void
  isLoading: boolean
  placeholder?: string
}

export function ChatInput({ onSubmit, isLoading, placeholder }: ChatInputProps) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!input.trim() || isLoading) return
    onSubmit(input.trim())
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() }
  }

  useEffect(() => {
    if (!textareaRef.current) return
    textareaRef.current.style.height = 'auto'
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
  }, [input])

  const hasContent = input.trim().length > 0

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className={cn(
        'relative rounded-2xl border transition-all duration-200',
        'bg-card shadow-sm',
        hasContent
          ? 'border-primary/40 shadow-md ring-2 ring-primary/8'
          : 'border-border hover:border-border/70',
        isLoading && 'opacity-80 pointer-events-none'
      )}>
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || 'Tanyakan analisis kepada Agrinas AI...'}
          rows={1}
          disabled={isLoading}
          className={cn(
            'w-full px-5 pt-3.5 pb-14 bg-transparent resize-none',
            'text-[14.5px] text-foreground placeholder:text-muted-foreground',
            'leading-relaxed font-medium scrollbar-hide',
            'outline-none border-none ring-0 shadow-none',
            'focus:ring-0 focus:outline-none'
          )}
          style={{ minHeight: '52px', maxHeight: '200px', boxShadow: 'none' }}
        />

        {/* Bottom toolbar */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 pb-3">
          {/* Left: attachment actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted transition-all duration-150"
              title="Lampirkan file"
            >
              <Paperclip className="w-4 h-4" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted transition-all duration-150"
              title="Voice input"
            >
              <Mic className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </div>

          {/* Right: send */}
          <div className="flex items-center gap-2">
            {input.length > 300 && (
              <span className="text-[11px] tabular-nums text-muted-foreground/60">{input.length}/4000</span>
            )}
            <button
              onClick={() => handleSubmit()}
              disabled={!hasContent || isLoading}
              className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200',
                hasContent && !isLoading
                  ? 'bg-primary text-primary-foreground shadow-md hover:opacity-90 active:scale-95'
                  : 'bg-muted text-muted-foreground/30 cursor-not-allowed'
              )}
            >
              {isLoading
                ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                : <Send className="w-4 h-4" strokeWidth={2.5} />
              }
            </button>
          </div>
        </div>
      </div>

      {/* Footer hint */}
      <div className="flex items-center justify-center gap-1.5 mt-2.5">
        <kbd className="inline-flex items-center gap-0.5 font-mono text-[10px] bg-muted border border-border rounded-md px-1.5 py-0.5 text-muted-foreground">Enter</kbd>
        <span className="text-[11px] text-muted-foreground/50 font-medium">kirim</span>
        <span className="text-[11px] text-muted-foreground/30">·</span>
        <kbd className="inline-flex items-center gap-0.5 font-mono text-[10px] bg-muted border border-border rounded-md px-1.5 py-0.5 text-muted-foreground">⇧ Enter</kbd>
        <span className="text-[11px] text-muted-foreground/50 font-medium">baris baru</span>
      </div>
    </div>
  )
}
