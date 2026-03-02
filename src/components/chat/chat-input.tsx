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
  const [input, setInput]     = useState('')
  const [focused, setFocused] = useState(false)
  const textareaRef           = useRef<HTMLTextAreaElement>(null)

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
      <div
        className={cn(
          'relative rounded-2xl border transition-all duration-200 bg-card',
          focused && hasContent
            ? 'border-primary/50 shadow-lg shadow-primary/8 ring-3 ring-primary/10'
            : focused
            ? 'border-border/80 shadow-md ring-2 ring-border/20'
            : 'border-border shadow-sm hover:border-border/70',
          isLoading && 'opacity-75 pointer-events-none',
        )}
      >
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder || 'Tanyakan analisis kepada Agrinas AI...'}
          rows={1}
          disabled={isLoading}
          className={cn(
            'w-full px-5 pt-3.5 pb-14 bg-transparent resize-none',
            'text-[14px] text-foreground placeholder:text-muted-foreground/60',
            'leading-relaxed font-medium scrollbar-hide',
            'outline-none border-none ring-0 shadow-none focus:ring-0 focus:outline-none',
          )}
          style={{ minHeight: '52px', maxHeight: '200px', boxShadow: 'none' }}
        />

        {/* Bottom toolbar */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 pb-3">

          {/* Left — attachment actions */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted transition-all duration-150"
              title="Lampirkan file"
            >
              <Paperclip className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted transition-all duration-150"
              title="Voice input"
            >
              <Mic className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {/* Char count */}
            {input.length > 300 && (
              <span className={cn(
                'text-[11px] tabular-nums font-mono transition-colors',
                input.length > 3800 ? 'text-destructive' : 'text-muted-foreground/50',
              )}>
                {input.length}/4000
              </span>
            )}

            {/* Send button */}
            <button
              onClick={() => handleSubmit()}
              disabled={!hasContent || isLoading}
              className={cn(
                'relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 overflow-hidden',
                hasContent && !isLoading
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30 hover:opacity-90 active:scale-95'
                  : 'bg-muted/80 text-muted-foreground/30 cursor-not-allowed',
              )}
            >
              {/* Shimmer on hover */}
              {hasContent && !isLoading && (
                <div className="absolute inset-0 bg-linear-to-tr from-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
              )}
              {isLoading
                ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                : <Send className="w-3.5 h-3.5" strokeWidth={2.5} />
              }
            </button>
          </div>
        </div>
      </div>

      {/* Footer hint */}
      <div className="flex items-center justify-center gap-1.5 mt-2.5">
        <kbd className="inline-flex items-center gap-0.5 font-mono text-[10px] bg-muted border border-border rounded-md px-1.5 py-0.5 text-muted-foreground/60">↵</kbd>
        <span className="text-[11px] text-muted-foreground/40 font-medium">kirim</span>
        <span className="text-[11px] text-muted-foreground/25">·</span>
        <kbd className="inline-flex items-center gap-0.5 font-mono text-[10px] bg-muted border border-border rounded-md px-1.5 py-0.5 text-muted-foreground/60">⇧↵</kbd>
        <span className="text-[11px] text-muted-foreground/40 font-medium">baris baru</span>
      </div>
    </div>
  )
}
