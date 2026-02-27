'use client'
import React, { useEffect, useState, useId, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import mermaid from 'mermaid'
import { Sprout, User, ZoomIn, X, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'

/* ─────────────────────────────────────────────
   Mermaid Diagram
───────────────────────────────────────────── */
function Mermaid({ chart }: { chart: string }) {
  const { resolvedTheme } = useTheme()
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const [svg, setSvg]       = useState('')
  const [err, setErr]       = useState<string | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const [scale, setScale]   = useState(1)

  useEffect(() => {
    const dark = resolvedTheme === 'dark'
    try {
      mermaid.initialize({
        startOnLoad: false, theme: 'base', securityLevel: 'loose',
        fontFamily: 'DM Sans, ui-sans-serif, system-ui, sans-serif',
        themeVariables: dark ? {
          fontSize: '13px', primaryColor: '#064e3b', primaryBorderColor: '#34d399',
          lineColor: '#4b5563', textColor: '#e5e7eb', mainBkg: '#1f2937',
          nodeBorder: '#34d399', clusterBkg: '#111827', clusterBorder: '#374151',
        } : {
          fontSize: '13px', primaryColor: '#f0fdf4', primaryBorderColor: '#16a34a',
          lineColor: '#9ca3af', textColor: '#1f2937', mainBkg: '#ffffff',
          nodeBorder: '#16a34a', clusterBkg: '#f9fafb', clusterBorder: '#e5e7eb',
        },
        flowchart: { htmlLabels: true, curve: 'basis', nodeSpacing: 60, rankSpacing: 90 },
      })
    } catch {}
    ;(async () => {
      if (!chart) return
      try { const r = await mermaid.render(id, chart); setSvg(r.svg); setErr(null) }
      catch (e: any) { setErr(e.message || 'Render error') }
    })()
  }, [chart, id, resolvedTheme])

  useEffect(() => {
    if (!zoomed) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setZoomed(false); setScale(1) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoomed])

  if (err) return (
    <div className="my-4 p-4 bg-destructive/8 border border-destructive/20 rounded-xl text-sm text-destructive">
      <strong>Diagram error: </strong>{err}
    </div>
  )
  if (!svg) return (
    <div className="my-4 h-20 flex items-center justify-center bg-muted rounded-xl border border-border">
      <div className="flex gap-1.5 text-muted-foreground">
        <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
      </div>
    </div>
  )

  return (
    <>
      <div
        className="my-4 bg-card rounded-xl border border-border shadow-sm overflow-hidden hover:border-primary/30 hover:shadow-md transition-all cursor-zoom-in group"
        onClick={() => setZoomed(true)}
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/50">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Visualisasi</span>
          <ZoomIn className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="p-5 overflow-auto"><div dangerouslySetInnerHTML={{ __html: svg }} /></div>
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setZoomed(false)}
        >
          <div
            className="bg-card border border-border w-[96vw] h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/40 shrink-0">
              <h3 className="text-sm font-semibold text-foreground">Detail Visualisasi</h3>
              <div className="flex items-center gap-2">
                <div className="flex items-center border border-border rounded-xl overflow-hidden bg-card">
                  <button onClick={() => setScale(s => Math.max(s-0.2, 0.4))} disabled={scale<=0.4} className="px-3 py-1.5 text-sm text-foreground/60 hover:bg-muted disabled:opacity-30">−</button>
                  <span className="px-3 py-1.5 text-xs font-mono text-muted-foreground border-x border-border min-w-14 text-center tabular-nums">{Math.round(scale*100)}%</span>
                  <button onClick={() => setScale(s => Math.min(s+0.2, 3))} disabled={scale>=3} className="px-3 py-1.5 text-sm text-foreground/60 hover:bg-muted disabled:opacity-30">+</button>
                </div>
                <button onClick={() => setZoomed(false)} className="w-8 h-8 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-muted/20">
              <div
                className="bg-card p-8 rounded-xl shadow-md border border-border transition-transform duration-200"
                style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
              >
                <div dangerouslySetInnerHTML={{ __html: svg }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/* ─────────────────────────────────────────────
   Mermaid sanitizer — strips chars that break the parser
───────────────────────────────────────────── */
function sanitizeLabel(l: string) {
  return l
    .trim()
    .replace(/^["\'\`]|["\'\`]$/g, '')   // strip surrounding quotes
    .replace(/</g, ' lt ').replace(/>/g, ' gt ')  // angle brackets
    .replace(/\|/g, '-')                          // pipe breaks edge syntax
    .replace(/%/g, ' pct')                         // percent sign causes PS token error
    .replace(/\(/g, ' ').replace(/\)/g, ' ')     // parens break STADIUMEND etc.
    .replace(/\[/g, ' ').replace(/\]/g, ' ')     // square brackets
    .replace(/\{/g, ' ').replace(/\}/g, ' ')     // curly brackets
    .replace(/"/g, "'")                            // double quotes → single (safe in quoted label)
    .replace(/:/g, ' -')                           // colon can confuse parser
    .replace(/\s+/g, ' ')
    .trim()
}
function sanitizeMermaid(code: string) {
  let c = String(code).trim()

  // 1. Normalize graph direction
  c = c.replace(/^(graph\s+[A-Za-z]{2,3})([ \t\n])/i, 'graph TD$2')

  const q = (label: string) => '"' + sanitizeLabel(label) + '"'

  // 2. Sanitize ALL quoted node labels: nodeId["..."] nodeId{"..."} nodeId(("..."))
  //    Use non-greedy match inside quotes to avoid crossing label boundaries
  c = c.replace(/([A-Za-z0-9_]+)\["([^"]*)"\]/g,      (_, id, l) => `${id}[${q(l)}]`)
  c = c.replace(/([A-Za-z0-9_]+)\{"([^"]*)"\}/g,      (_, id, l) => `${id}{${q(l)}}`)
  c = c.replace(/([A-Za-z0-9_]+)\(\("([^"]*)"\)\)/g, (_, id, l) => `${id}((${q(l)}))`)

  // 3. Sanitize unquoted node labels
  c = c.replace(/([A-Za-z0-9_]+)\[([^\]"\[{}\n]+)\]/g, (_, id, l) => `${id}[${q(l)}]`)
  c = c.replace(/([A-Za-z0-9_]+)\{([^}"\[\]{}\n]+)\}/g, (_, id, l) => `${id}{${q(l)}}`)

  // 4. Sanitize BOTH edge label syntaxes:
  //    a) A --|label|--> B   (explicit arrow with pipe-labels)
  //    b) A --> |label| B    (shorthand pipe labels — this was missing!)
  c = c.replace(/--\|([^|\n]*)\|-->/g,          (_, l) => `--|${sanitizeLabel(l)}|-->`)
  c = c.replace(/(-->|==>|-.->)\s*\|([^|\n]*)\|/g, (_, arrow, l) => `${arrow} |${sanitizeLabel(l)}|`)

  // 5. Strip %% comments that might slip through (Mermaid parses %% as comment start)
  c = c.replace(/^%%.*$/gm, '')

  return c
}

/* ─────────────────────────────────────────────
   CodeBlock — fenced code with copy button
   MUST only ever be rendered outside of <p> context
───────────────────────────────────────────── */
function CodeBlock({ lang, children }: { lang?: string; children: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => { navigator.clipboard.writeText(children); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  return (
    <div className="my-3 rounded-xl overflow-hidden border shadow-sm" style={{ background: 'oklch(0.1 0.015 265)', borderColor: 'oklch(0.22 0.015 265)' }}>
      <div className="flex items-center justify-between px-4 py-2" style={{ background: 'oklch(0.13 0.015 265)', borderBottom: '1px solid oklch(0.22 0.015 265)' }}>
        <span className="text-[11px] font-mono text-gray-400 lowercase">{lang || 'code'}</span>
        <button onClick={copy} className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-gray-200 transition-colors py-0.5 px-2 rounded-md hover:bg-white/10">
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto m-0" style={{ background: 'oklch(0.1 0.015 265)' }}>
        <code className="text-[12.5px] text-gray-200 font-mono leading-relaxed whitespace-pre">{children}</code>
      </pre>
    </div>
  )
}

/* ─────────────────────────────────────────────
   TableWrapper
───────────────────────────────────────────── */
function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px] leading-snug">{children}</table>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   ChatMessage
───────────────────────────────────────────── */
interface ChatMessageProps {
  content: string
  isUser: boolean
  timestamp?: Date | string
}

export function ChatMessage({ content, isUser, timestamp }: ChatMessageProps) {
  const fmt = (d?: Date | string) =>
    d ? new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''

  return (
    <div className={cn('flex gap-3 w-full', isUser ? 'justify-end animate-msg-right' : 'justify-start animate-msg-left')}>

      {!isUser && (
        <div className="shrink-0 mt-1">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-sm ring-2 ring-primary/15">
            <Sprout className="w-4 h-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
        </div>
      )}

      <div className={cn('flex flex-col min-w-0', isUser ? 'items-end max-w-[72%]' : 'items-start flex-1')}>

        {isUser ? (
          <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-foreground text-background shadow-sm">
            <p className="text-[14.5px] leading-relaxed font-medium whitespace-pre-wrap">{content}</p>
          </div>
        ) : (
          <div className="w-full px-5 py-4 bg-card border border-border rounded-2xl rounded-tl-sm shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                /*
                 * KEY FIX — p must render as <div> so block children (CodeBlock, table, etc.)
                 * don't cause invalid HTML nesting hydration errors.
                 */
                p: ({ children }) => (
                  <div className="text-[14.5px] leading-[1.78] text-foreground/90 mb-3 last:mb-0">
                    {children}
                  </div>
                ),

                strong: ({ children }) => <strong className="font-[660] text-foreground">{children}</strong>,
                em: ({ children }) => <em className="italic text-muted-foreground">{children}</em>,

                h1: ({ children }) => <h1 className="text-[18px] font-bold text-foreground tracking-tight mb-3 mt-5 first:mt-0 pb-2 border-b border-border">{children}</h1>,
                h2: ({ children }) => <h2 className="text-[15px] font-bold text-foreground tracking-tight mb-2 mt-5 first:mt-0">{children}</h2>,
                h3: ({ children }) => <h3 className="text-[14px] font-semibold text-foreground mb-2 mt-4 first:mt-0">{children}</h3>,

                ul: ({ children }) => <ul className="my-3 space-y-1.5 pl-0 list-none">{children}</ul>,
                ol: ({ children }) => <ol className="my-3 space-y-1.5 pl-0 list-none">{children}</ol>,
                li: ({ children, ordered, index }: any) => (
                  <li className="flex gap-2.5 text-[14px] text-foreground/85 leading-[1.7]">
                    <span className="shrink-0 mt-0.75">
                      {ordered ? (
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                          {(index ?? 0) + 1}
                        </span>
                      ) : (
                        <span className="flex items-center justify-center w-5 h-[1.7em]">
                          <span className="w-1.25 h-1.25 rounded-full bg-primary inline-block" />
                        </span>
                      )}
                    </span>
                    <span className="flex-1 min-w-0">{children}</span>
                  </li>
                ),

                blockquote: ({ children }) => (
                  <div className="border-l-[3px] border-primary bg-accent/50 pl-4 pr-3 py-3 my-4 rounded-r-xl text-accent-foreground italic text-[13.5px] leading-relaxed">
                    {children}
                  </div>
                ),

                hr: () => <hr className="my-5 border-border" />,

                table: ({ children }) => <TableWrapper>{children}</TableWrapper>,
                thead: ({ children }) => <thead className="bg-muted/80 border-b border-border">{children}</thead>,
                th: ({ children }) => (
                  <th className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground bg-muted/60 border-r border-border last:border-r-0" style={{ minWidth: '80px' }}>
                    {children}
                  </th>
                ),
                tbody: ({ children }) => <tbody className="divide-y divide-border bg-card">{children}</tbody>,
                tr: ({ children }) => <tr className="hover:bg-muted/30 transition-colors">{children}</tr>,
                td: ({ children }) => (
                  <td className="px-3 py-2.5 text-[13px] text-foreground/80 align-top border-r border-border last:border-r-0" style={{ minWidth: '80px', maxWidth: '320px' }}>
                    {children}
                  </td>
                ),

                /*
                 * CRITICAL — code vs pre handling to avoid hydration errors:
                 *
                 * react-markdown renders fenced code blocks as:
                 *   <pre><code className="language-xxx">...</code></pre>
                 *
                 * We intercept at the <pre> level so CodeBlock (<div>) is NEVER
                 * placed inside a <p>. The <code> handler only runs for truly
                 * inline code that is already inside a text context.
                 *
                 * Do NOT handle block code in the `code` component — it will be
                 * called with inline=false but still nested inside <p> in the vdom.
                 */
                pre: ({ children }: any) => {
                  // children is the <code> element rendered by react-markdown
                  const child = Array.isArray(children) ? children[0] : children
                  const className = (child?.props?.className as string) || ''
                  const lang = /language-(\w+)/.exec(className)?.[1]
                  const text = String(child?.props?.children ?? '').replace(/\n$/, '')

                  if (lang === 'mermaid') return <Mermaid chart={sanitizeMermaid(text)} />
                  return <CodeBlock lang={lang}>{text}</CodeBlock>
                },

                code: ({ node, className, children, ...props }: any) => {
                  /*
                   * This handler only fires for INLINE code — i.e., `backtick` text
                   * inside paragraphs, list items, table cells, etc.
                   * Block code is fully handled by the `pre` handler above.
                   */
                  return (
                    <code
                      className="bg-muted text-foreground px-1.5 py-0.5 rounded-md text-[12.5px] font-mono border border-border leading-none"
                      {...props}
                    >
                      {children}
                    </code>
                  )
                },
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}

        <div className={cn('flex items-center gap-1 mt-1.5', isUser ? 'pr-1' : 'pl-1')}>
          <span className="text-[11px] text-muted-foreground/50 tabular-nums">{fmt(timestamp)}</span>
          {isUser && (
            <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      </div>

      {isUser && (
        <div className="shrink-0 mt-1">
          <div className="w-8 h-8 rounded-xl bg-secondary border border-border flex items-center justify-center shadow-sm">
            <User className="w-4 h-4 text-foreground/60" strokeWidth={1.8} />
          </div>
        </div>
      )}
    </div>
  )
}
