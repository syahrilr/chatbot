'use client';

import { AlertBadge } from '@/components/chat/alert-badge';
import { AlertPanel } from '@/components/chat/alert-panel';
import { AlertToast } from '@/components/chat/alert-toast';
import { ChatInput } from '@/components/chat/chat-input';
import { ChatMessage } from '@/components/chat/chat-message';
import { ChatSession, ChatSidebar } from '@/components/chat/chat-sidebar';
import { DataInsights } from '@/components/chat/data-insights';
import { ReportPanel } from '@/components/chat/report-panel';
import { SuggestedPrompts } from '@/components/chat/suggested-prompts';
import { ThemeToggle } from '@/components/theme-toggle';
import { AlertProvider } from '@/contexts/alert-context';
import type { ReportRequest } from '@/lib/report-api';
import { FileText, Loader2, LoaderCircle, Menu, Sparkles, LayoutGrid } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  insights?: any;
}

const CONFIG = {
  CHAT_URL: process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/agrinas-chatbot',
  HISTORY_URL: process.env.NEXT_PUBLIC_N8N_HISTORY_URL || 'http://localhost:5678/webhook/agrinas-chat-history',
  SESSION_LIST_URL: process.env.NEXT_PUBLIC_N8N_SESSION_LIST_URL || 'http://localhost:5678/webhook/all-chat-dump',
};

const generateSessionId = () =>
  `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

function parseReportIntent(content: string): Partial<ReportRequest> | null {
  const lower = content.toLowerCase();
  const typeMap: Record<string, ReportRequest['reportType']> = {
    'eksekutif': 'EXECUTIVE_MONTHLY', 'executive': 'EXECUTIVE_MONTHLY',
    'estate': 'ESTATE_OPERATIONAL', 'operasional': 'ESTATE_OPERATIONAL',
    'mill': 'MILL_PERFORMANCE', 'pabrik': 'MILL_PERFORMANCE',
    'supply chain': 'SUPPLY_CHAIN_AUDIT', 'logistik': 'SUPPLY_CHAIN_AUDIT',
    'keuangan': 'FINANCIAL_REVIEW', 'financial': 'FINANCIAL_REVIEW',
    'sentinel': 'SENTINEL_DIGEST', 'terpadu': 'INTEGRATED_FULL', 'integrated': 'INTEGRATED_FULL',
  };
  const keywords = ['laporan', 'report', 'generate', 'buat laporan', 'buatkan laporan'];
  if (!keywords.some(k => lower.includes(k))) return null;
  let reportType: ReportRequest['reportType'] = 'EXECUTIVE_MONTHLY';
  for (const [keyword, type] of Object.entries(typeMap)) {
    if (lower.includes(keyword)) { reportType = type; break; }
  }
  const estateMatch = content.match(/estate[-\s]?(?:id[:\s]*)?[\w-]+/i);
  const millMatch   = content.match(/mill[-\s]?(?:id[:\s]*)?[\w-]+/i);
  const regionMatch = content.match(/region[-\s]?(?:id[:\s]*)?[\w-]+/i);
  return {
    reportType,
    estateId: estateMatch?.[1] || undefined,
    millId:   millMatch?.[1]   || undefined,
    regionId: regionMatch?.[1] || undefined,
  };
}

function ChatPageInner({ userId }: { userId: string }) {
  const [messages, setMessages]                   = useState<Message[]>([]);
  const [isLoading, setIsLoading]                 = useState(false);
  const [isHistoryLoading, setIsHistoryLoading]   = useState(false);
  const [currentSessionId, setCurrentSessionId]   = useState('');
  const [sessions, setSessions]                   = useState<ChatSession[]>([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed]   = useState(false);
  const [isAlertPanelOpen, setIsAlertPanelOpen]       = useState(false);
  const [isReportPanelOpen, setIsReportPanelOpen]     = useState(false);
  const [reportInitial, setReportInitial]             = useState<Partial<ReportRequest> | undefined>();

  const messagesEndRef       = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const router               = useRouter();

  useEffect(() => {
    initializeChat();
    const handler = () => setIsAlertPanelOpen(true);
    window.addEventListener('open-alert-panel', handler);
    const reportHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail as Partial<ReportRequest> | undefined;
      setReportInitial(detail); setIsReportPanelOpen(true);
    };
    window.addEventListener('open-report-panel', reportHandler);
    const saved = localStorage.getItem('agrinas_sidebar_collapsed');
    if (saved === 'true') setIsSidebarCollapsed(true);
    return () => {
      window.removeEventListener('open-alert-panel', handler);
      window.removeEventListener('open-report-panel', reportHandler);
    };
  }, []);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed(prev => {
      localStorage.setItem('agrinas_sidebar_collapsed', String(!prev));
      return !prev;
    });
  };

  const initializeChat = async () => {
    await fetchSessionList();
    const active = localStorage.getItem('agrinas_active_session_id');
    if (!active) handleNewChat();
    else { setCurrentSessionId(active); fetchHistory(active); }
  };

  const fetchSessionList = async () => {
    try {
      const res  = await fetch(CONFIG.SESSION_LIST_URL);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const raw  = Array.isArray(data) ? data : (data.data || []);
      const mapped: ChatSession[] = raw
        .filter((s: any) => {
          const sid = s.session_id || '';
          return !['system_', 'toast_', 'alert_', 'panel_'].some(p => sid.startsWith(p));
        })
        .map((s: any) => ({
          id:    s.session_id,
          title: s.messages?.find((m: any) => m.isUser)?.content?.substring(0, 40) || 'Percakapan Baru',
          date:  s.last_active,
        }));
      setSessions(mapped);
      localStorage.setItem('agrinas_chat_sessions', JSON.stringify(mapped));
    } catch {
      const saved = localStorage.getItem('agrinas_chat_sessions');
      if (saved) setSessions(JSON.parse(saved));
    }
  };

  const fetchHistory = async (sid: string) => {
    setIsHistoryLoading(true); setMessages([]);
    try {
      const res  = await fetch(`${CONFIG.HISTORY_URL}?session_id=${sid}&t=${Date.now()}`);
      if (!res.ok) return;
      const text = await res.text(); if (!text) return;
      let data: any; try { data = JSON.parse(text); } catch { return; }
      const raw  = Array.isArray(data) ? data : (data.data || data.json || []);
      setMessages(raw.map((item: any) => ({
        id:        item.id || Math.random().toString(),
        content:   item.content || '',
        isUser:    typeof item.isUser === 'boolean' ? item.isUser : item.role === 'user',
        timestamp: item.timestamp ? new Date(item.timestamp) : new Date(),
        insights:  !item.isUser ? parseInsights(item.content || '') : undefined,
      })));
    } catch (e) { console.error(e); }
    finally { setIsHistoryLoading(false); }
  };

  const updateSidebarLocal = (id: string, text: string) => {
    const s: ChatSession = { id, title: text.substring(0, 30) + (text.length > 30 ? '...' : ''), date: new Date().toISOString() };
    setSessions(prev => [s, ...prev.filter(x => x.id !== id)]);
  };

  const handleSendMessage = async (content: string) => {
    const reportIntent = parseReportIntent(content);
    if (reportIntent) {
      const userMsg: Message = { id: Date.now().toString(), content, isUser: true, timestamp: new Date() };
      setMessages(prev => [...prev, userMsg]);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: `Saya akan membuka **Report Generator** untuk Anda. Silakan lengkapi konfigurasi dan klik Generate.\n\n> Laporan yang dihasilkan mencakup KPI, analisis risiko, dan rekomendasi tindakan berdasarkan data real-time.`,
        isUser: false, timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
      setReportInitial(reportIntent);
      setTimeout(() => setIsReportPanelOpen(true), 400);
      return;
    }

    const userMsg: Message = { id: Date.now().toString(), content, isUser: true, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    if (messages.length === 0) updateSidebarLocal(currentSessionId, content);

    try {
      const res = await fetch(CONFIG.CHAT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: content, session_id: currentSessionId, user_id: userId, timestamp: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error('Server error');
      const data = await res.json();
      let rc = 'Maaf, tidak ada respon.';
      if (data?.response) rc = data.response;
      else if (Array.isArray(data) && data.length) rc = data[0].output || data[0].response || JSON.stringify(data);
      else if (typeof data === 'object') rc = data.output || JSON.stringify(data);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), content: rc,
        isUser: false, timestamp: new Date(), insights: parseInsights(rc),
      }]);
      if (messages.length === 0) fetchSessionList();
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        content: '⚠️ Gagal terhubung ke Agrinas Brain. Periksa koneksi dan coba lagi.',
        isUser: false, timestamp: new Date(),
      }]);
    } finally { setIsLoading(false); }
  };

  const parseInsights = (_content: string) =>
    ({ title: 'Key Insights', type: 'general', data: [] as any[] });

  const handleNewChat = () => {
    const id = generateSessionId();
    setCurrentSessionId(id); setMessages([]);
    localStorage.setItem('agrinas_active_session_id', id);
  };

  const handleSelectSession = (id: string) => {
    if (id === currentSessionId) return;
    setCurrentSessionId(id);
    localStorage.setItem('agrinas_active_session_id', id);
    fetchHistory(id);
    if (window.innerWidth < 1024) setIsMobileSidebarOpen(false);
  };

  const handleDeleteSession = async (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    localStorage.setItem('agrinas_chat_sessions', JSON.stringify(sessions.filter(s => s.id !== id)));
    if (currentSessionId === id) handleNewChat();
    try { await fetch(`${CONFIG.HISTORY_URL}?session_id=${id}`, { method: 'DELETE' }); } catch { }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const isEmpty = messages.length === 0 && !isHistoryLoading;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">

      <ChatSidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
        userId={userId}
      />

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 relative">

        {/* Ambient mesh background — only on empty state */}
        {isEmpty && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
            <div style={{
              position: 'absolute', top: '-20%', left: '30%',
              width: 600, height: 600, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)',
              filter: 'blur(40px)',
            }} />
            <div style={{
              position: 'absolute', bottom: '10%', right: '10%',
              width: 400, height: 400, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%)',
              filter: 'blur(40px)',
            }} />
          </div>
        )}

        {/* ── Header ── */}
        <header className="shrink-0 h-14 flex items-center justify-between px-4 sm:px-5 border-b border-border bg-background/90 backdrop-blur-xl z-20">

          {/* Left */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Menu className="w-4.5 h-4.5" strokeWidth={1.8} />
            </button>

            <div className="flex items-center gap-2.5">
              {/* Logo mark */}
              <div className="relative w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-sm shadow-primary/30">
                <Sparkles className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={2.5} />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-background" />
              </div>
              <div className="hidden sm:block leading-none">
                <p className="text-[13px] font-bold text-foreground tracking-tight">Agrinas Intelligence</p>
                <p className="text-[10px] text-muted-foreground/70 font-medium tracking-wide mt-0.5">Enterprise Analytics</p>
              </div>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1.5">
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-semibold text-muted-foreground border border-border hover:bg-muted hover:text-foreground transition-all"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Dashboard
            </Link>

            <ThemeToggle />

            {/* Report button */}
            <button
              onClick={() => { setReportInitial(undefined); setIsReportPanelOpen(true); }}
              className="relative w-8 h-8 rounded-lg flex items-center justify-center border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
              title="Generate Laporan"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>

            <AlertBadge onClick={() => setIsAlertPanelOpen(true)} />
          </div>
        </header>

        {/* ── Message scroll area ── */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto scroll-smooth">
          <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-8">

            {isHistoryLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <LoaderCircle className="w-5 h-5 text-primary animate-spin" strokeWidth={1.8} />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium">Memuat percakapan...</p>
              </div>

            ) : isEmpty ? (
              /* ── Empty / welcome state ── */
              <div className="flex flex-col items-center min-h-[65vh] pt-8 animate-fade-up">
                <div className="text-center mb-10 max-w-lg space-y-5">

                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-1">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
                    </span>
                    <span className="text-[11px] font-bold text-primary tracking-wide uppercase">AI-Powered Intelligence</span>
                  </div>

                  {/* Headline */}
                  <div className="space-y-2">
                    <h2 className="text-[2.4rem] font-extrabold tracking-tight leading-[1.1] text-foreground">
                      Selamat datang di<br />
                      <span className="text-primary">Agrinas Intelligence</span>
                    </h2>
                    <p className="text-[15px] text-muted-foreground leading-relaxed max-w-sm mx-auto">
                      Analisis data operasional, produksi, dan keuangan perkebunan sawit dengan kecerdasan buatan.
                    </p>
                  </div>

                  {/* CTA buttons */}
                  <div className="flex gap-2.5 justify-center flex-wrap pt-1">
                    <Button
                      onClick={() => router.push('/dashboard')}
                      variant="outline"
                      className="h-9 px-4 text-sm font-semibold rounded-xl gap-2 border-border"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Buka Dashboard
                    </Button>
                    <Button
                      onClick={() => { setReportInitial(undefined); setIsReportPanelOpen(true); }}
                      className="h-9 px-4 text-sm font-semibold rounded-xl gap-2 shadow-sm shadow-primary/30"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Generate Laporan
                    </Button>
                  </div>
                </div>

                <SuggestedPrompts onSelect={handleSendMessage} isLoading={isLoading} />
              </div>

            ) : (
              /* ── Messages ── */
              <div className="space-y-6">
                {messages.map(msg => (
                  <div key={msg.id}>
                    <ChatMessage content={msg.content} isUser={msg.isUser} timestamp={msg.timestamp} />
                    {msg.insights && msg.insights.data?.length > 0 && (
                      <div className="ml-11 mt-3">
                        <DataInsights title={msg.insights.title} data={msg.insights.data} type={msg.insights.type} />
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing indicator */}
                {isLoading && (
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-sm shadow-primary/25 ring-2 ring-primary/15">
                      <Loader2 className="w-3.5 h-3.5 text-primary-foreground animate-spin" strokeWidth={2} />
                    </div>
                    <div className="flex items-center gap-1.5 h-9 px-4 bg-card border border-border rounded-2xl rounded-tl-sm shadow-sm">
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* ── Input area ── */}
        <div className="shrink-0 border-t border-border bg-background/90 backdrop-blur-xl px-4 sm:px-6 py-4">
          <ChatInput
            onSubmit={handleSendMessage}
            isLoading={isLoading}
            placeholder="Tanyakan tentang produksi, performa estate, logistik, atau keuangan..."
          />
        </div>
      </div>

      {/* ── Panels ── */}
      <AlertToast />
      <AlertPanel isOpen={isAlertPanelOpen} onClose={() => setIsAlertPanelOpen(false)} userId={userId} onSendMessage={handleSendMessage} />
      <ReportPanel isOpen={isReportPanelOpen} onClose={() => setIsReportPanelOpen(false)} onSendMessage={handleSendMessage} initialRequest={reportInitial} />
    </div>
  );
}

export default function ChatPage() {
  const [userId] = useState(() => {
    if (typeof window === 'undefined') return 'anonymous';
    let id = localStorage.getItem('agrinas_user_id');
    if (!id) {
      id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('agrinas_user_id', id);
    }
    return id;
  });

  return (
    <AlertProvider userId={userId} pollInterval={60000}>
      <ChatPageInner userId={userId} />
    </AlertProvider>
  );
}
