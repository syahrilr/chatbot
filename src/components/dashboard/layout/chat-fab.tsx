'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Sparkles, MessageCircleQuestion, X } from 'lucide-react'

export function ChatFab() {
  const [hovered, setHovered] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Stagger the mount entrance animation
    const t = setTimeout(() => setMounted(true), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      {/* ── Scoped keyframe styles ─────────────────────────────── */}
      <style>{`
        @keyframes fab-enter {
          0%   { opacity: 0; transform: scale(0.4) rotate(-20deg) translateY(24px); }
          60%  { opacity: 1; transform: scale(1.08) rotate(4deg) translateY(-4px); }
          100% { transform: scale(1) rotate(0deg) translateY(0); }
        }

        @keyframes ring-pulse-1 {
          0%,100% { transform: scale(1);   opacity: 0.4; }
          50%     { transform: scale(1.6); opacity: 0;   }
        }
        @keyframes ring-pulse-2 {
          0%,100% { transform: scale(1);    opacity: 0.3; }
          50%     { transform: scale(2.0);  opacity: 0;   }
        }
        @keyframes ring-pulse-3 {
          0%,100% { transform: scale(1);    opacity: 0.15; }
          50%     { transform: scale(2.4);  opacity: 0;    }
        }

        @keyframes orbit {
          from { transform: rotate(0deg)   translateX(30px) rotate(0deg); }
          to   { transform: rotate(360deg) translateX(30px) rotate(-360deg); }
        }
        @keyframes orbit-reverse {
          from { transform: rotate(0deg)   translateX(22px) rotate(0deg); }
          to   { transform: rotate(-360deg) translateX(22px) rotate(360deg); }
        }

        @keyframes shimmer-rotate {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        @keyframes dot-bounce {
          0%,80%,100% { transform: scale(0); opacity: 0; }
          40%         { transform: scale(1); opacity: 1; }
        }

        @keyframes label-slide {
          from { opacity: 0; transform: translateX(8px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .fab-container { animation: fab-enter 0.7s cubic-bezier(0.34,1.56,0.64,1) both; }

        .fab-ring-1 { animation: ring-pulse-1 2.4s ease-out infinite; }
        .fab-ring-2 { animation: ring-pulse-2 2.4s ease-out 0.3s infinite; }
        .fab-ring-3 { animation: ring-pulse-3 2.4s ease-out 0.6s infinite; }

        .fab-orbit-dot  { animation: orbit         6s linear infinite; }
        .fab-orbit-dot2 { animation: orbit-reverse 4s linear infinite; }

        .fab-shimmer { animation: shimmer-rotate 4s linear infinite; }

        .fab-typing-dot-1 { animation: dot-bounce 1.4s ease-in-out 0.0s infinite; }
        .fab-typing-dot-2 { animation: dot-bounce 1.4s ease-in-out 0.2s infinite; }
        .fab-typing-dot-3 { animation: dot-bounce 1.4s ease-in-out 0.4s infinite; }

        .fab-label { animation: label-slide 0.25s ease-out both; }
      `}</style>

      <div
        className="fixed bottom-8 right-8 z-50 flex items-center gap-3 justify-end"
        style={{ opacity: mounted ? 1 : 0, transition: 'opacity 0.01s' }}
      >

        {/* ── Hover label ─────────────────────────────────────── */}
        {hovered && (
          <div className="fab-label pointer-events-none">
            <div className="relative flex items-center gap-2.5 bg-foreground text-background text-[11px] font-semibold tracking-wide px-4 py-2.5 rounded-2xl shadow-xl whitespace-nowrap">
              {/* typing dots */}
              <div className="flex items-center gap-0.75">
                <span className="fab-typing-dot-1 w-1.5 h-1.5 rounded-full bg-background/60 inline-block" />
                <span className="fab-typing-dot-2 w-1.5 h-1.5 rounded-full bg-background/60 inline-block" />
                <span className="fab-typing-dot-3 w-1.5 h-1.5 rounded-full bg-background/60 inline-block" />
              </div>
              Tanya Agrinas Intelligence
              {/* tail */}
              <span className="absolute -right-1.75 top-1/2 -translate-y-1/2 border-[7px] border-transparent border-l-foreground" />
            </div>
          </div>
        )}

        {/* ── FAB button ──────────────────────────────────────── */}
        <div
          className={`fab-container relative flex items-center justify-center`}
          style={{ width: 64, height: 64 }}
        >

          {/* Pulse rings — always visible, speed up on hover */}
          <div
            className="fab-ring-1 absolute inset-0 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(16,185,129,0.5) 0%, transparent 70%)',
              animationDuration: hovered ? '1.2s' : '2.4s',
            }}
          />
          <div
            className="fab-ring-2 absolute inset-0 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(5,150,105,0.35) 0%, transparent 70%)',
              animationDuration: hovered ? '1.2s' : '2.4s',
              animationDelay: hovered ? '0.15s' : '0.3s',
            }}
          />
          <div
            className="fab-ring-3 absolute inset-0 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
              animationDuration: hovered ? '1.2s' : '2.4s',
              animationDelay: hovered ? '0.3s' : '0.6s',
            }}
          />

          {/* Orbiting particles — only on hover */}
          {hovered && (
            <>
              <div className="fab-orbit-dot absolute pointer-events-none" style={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(16,185,129,0.9)', boxShadow: '0 0 6px rgba(16,185,129,0.8)' }} />
              </div>
              <div className="fab-orbit-dot2 absolute pointer-events-none" style={{ top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}>
                <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(251,191,36,0.9)', boxShadow: '0 0 5px rgba(251,191,36,0.7)' }} />
              </div>
            </>
          )}

          {/* Main button */}
          <Link
            href="/"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: '50%',
              // Multi-layer gradient
              background: hovered
                ? 'conic-gradient(from 180deg, #059669, #10b981, #34d399, #10b981, #059669)'
                : 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
              boxShadow: hovered
                ? '0 0 0 3px rgba(16,185,129,0.3), 0 0 0 6px rgba(16,185,129,0.1), 0 16px 40px -8px rgba(16,185,129,0.7), 0 4px 12px rgba(0,0,0,0.2)'
                : '0 0 0 3px rgba(16,185,129,0.2), 0 8px 24px -6px rgba(16,185,129,0.5), 0 2px 8px rgba(0,0,0,0.15)',
              transform: hovered ? 'scale(1.1)' : 'scale(1)',
              transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
              overflow: 'hidden',
              textDecoration: 'none',
              color: 'white',
            }}
          >
            {/* Shimmer conic sweep on hover */}
            {hovered && (
              <div
                className="fab-shimmer absolute pointer-events-none"
                style={{
                  inset: -8,
                  background: 'conic-gradient(from 0deg, transparent 0%, rgba(255,255,255,0.25) 20%, transparent 40%)',
                  borderRadius: '50%',
                }}
              />
            )}

            {/* Gloss top highlight */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '55%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, transparent 100%)',
              borderRadius: '50% 50% 0 0 / 60% 60% 0 0',
              pointerEvents: 'none',
            }} />

            {/* Online status dot */}
            <div style={{
              position: 'absolute', top: 4, right: 4,
              width: 10, height: 10, borderRadius: '50%',
              background: '#fbbf24',
              border: '2px solid rgba(255,255,255,0.9)',
              boxShadow: '0 0 6px rgba(251,191,36,0.8)',
              zIndex: 1,
            }} />

            {/* Icon layer */}
            <div style={{ position: 'relative', width: 26, height: 26 }}>
              {/* Sparkles — resting state */}
              <svg
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
                style={{
                  position: 'absolute', inset: 0, width: '100%', height: '100%',
                  transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
                  opacity: hovered ? 0 : 1,
                  transform: hovered ? 'scale(0.3) rotate(90deg)' : 'scale(1) rotate(0deg)',
                  filter: 'drop-shadow(0 0 4px rgba(255,255,255,0.5))',
                }}
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
              </svg>

              {/* Chat icon — hover state */}
              <svg
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
                style={{
                  position: 'absolute', inset: 0, width: '100%', height: '100%',
                  transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
                  opacity: hovered ? 1 : 0,
                  transform: hovered ? 'scale(1) rotate(0deg)' : 'scale(0.3) rotate(-90deg)',
                  filter: 'drop-shadow(0 0 4px rgba(255,255,255,0.5))',
                }}
              >
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                <path d="M8 12h.01M12 12h.01M16 12h.01" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} />
              </svg>
            </div>
          </Link>
        </div>
      </div>
    </>
  )
}
