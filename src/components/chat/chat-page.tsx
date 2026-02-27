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

// ── 🆕 Parser: deteksi intent generate report dari pesan chat ────────────────
// Jika AI atau user menyebut "generate report", parse parameternya untuk pre-fill form
function parseReportIntent(content: string): Partial<ReportRequest> | null {
  const lower = content.toLowerCase();

  // Deteksi tipe
  const typeMap: Record<string, ReportRequest['reportType']> = {
    'eksekutif':    'EXECUTIVE_MONTHLY',
    'executive':    'EXECUTIVE_MONTHLY',
    'estate':       'ESTATE_OPERATIONAL',
    'operasional':  'ESTATE_OPERATIONAL',
    'mill':         'MILL_PERFORMANCE',
    'pabrik':       'MILL_PERFORMANCE',
    'supply chain': 'SUPPLY_CHAIN_AUDIT',
    'logistik':     'SUPPLY_CHAIN_AUDIT',
    'keuangan':     'FINANCIAL_REVIEW',
    'financial':    'FINANCIAL_REVIEW',
    'sentinel':     'SENTINEL_DIGEST',
    'terpadu':      'INTEGRATED_FULL',
    'integrated':   'INTEGRATED_FULL',
  };

  const keywords = ['laporan', 'report', 'generate', 'buat laporan', 'buatkan laporan'];
  const hasReportIntent = keywords.some(k => lower.includes(k));
  if (!hasReportIntent) return null;

  let reportType: ReportRequest['reportType'] = 'EXECUTIVE_MONTHLY';
  for (const [keyword, type] of Object.entries(typeMap)) {
    if (lower.includes(keyword)) { reportType = type; break; }
  }

  // Parse estate/mill/region ID dari pesan jika disebut
  const estateMatch  = content.match(/estate[-\s]?(?:id[:\s]*)?([\w-]+)/i);
  const millMatch    = content.match(/mill[-\s]?(?:id[:\s]*)?([\w-]+)/i);
  const regionMatch  = content.match(/region[-\s]?(?:id[:\s]*)?([\w-]+)/i);

  return {
    reportType,
    estateId: estateMatch?.[1]  || undefined,
    millId:   millMatch?.[1]    || undefined,
    regionId: regionMatch?.[1]  || undefined,
  };
}

/* ── Inner page ── */
function ChatPageInner({ userId }: { userId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState('');
  const [sessions, setSessions] = useState<ChatSession[]>([]);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed]   = useState(false);
  const [isAlertPanelOpen, setIsAlertPanelOpen]       = useState(false);
  const [isReportPanelOpen, setIsReportPanelOpen]     = useState(false);
  const [reportInitial, setReportInitial]             = useState<Partial<ReportRequest> | undefined>();

  const messagesEndRef       = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  /* ── Init ── */
  useEffect(() => {
    initializeChat();
    const handler = () => setIsAlertPanelOpen(true);
    window.addEventListener('open-alert-panel', handler);

    const reportHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail as Partial<ReportRequest> | undefined;
      setReportInitial(detail);
      setIsReportPanelOpen(true);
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

  /* ── Session management ── */
  const initializeChat = async () => {
    await fetchSessionList();
    const active = localStorage.getItem('agrinas_active_session_id');
    if (!active) handleNewChat();
    else { setCurrentSessionId(active); fetchHistory(active); }
  };

  const fetchSessionList = async () => {
    try {
      const res = await fetch(CONFIG.SESSION_LIST_URL);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const raw = Array.isArray(data) ? data : (data.data || []);
      const mapped: ChatSession[] = raw
        .filter((s: any) => {
          const sid = s.session_id || '';
          return !['system_', 'toast_', 'alert_', 'panel_'].some(p => sid.startsWith(p));
        })
        .map((s: any) => ({
          id: s.session_id,
          title: s.messages?.find((m: any) => m.isUser)?.content?.substring(0, 40) || 'Percakapan Baru',
          date: s.last_active,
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
      const res = await fetch(`${CONFIG.HISTORY_URL}?session_id=${sid}&t=${Date.now()}`);
      if (!res.ok) return;
      const text = await res.text(); if (!text) return;
      let data: any; try { data = JSON.parse(text); } catch { return; }
      const raw = Array.isArray(data) ? data : (data.data || data.json || []);
      setMessages(raw.map((item: any) => ({
        id: item.id || Math.random().toString(),
        content: item.content || '',
        isUser: typeof item.isUser === 'boolean' ? item.isUser : item.role === 'user',
        timestamp: item.timestamp ? new Date(item.timestamp) : new Date(),
        insights: !item.isUser ? parseInsights(item.content || '') : undefined,
      })));
    } catch (e) { console.error(e); }
    finally { setIsHistoryLoading(false); }
  };

  const updateSidebarLocal = (id: string, text: string) => {
    const s: ChatSession = { id, title: text.substring(0, 30) + (text.length > 30 ? '...' : ''), date: new Date().toISOString() };
    setSessions(prev => [s, ...prev.filter(x => x.id !== id)]);
  };

  /* ── Message handling ── */
  const handleSendMessage = async (content: string) => {
    const reportIntent = parseReportIntent(content);
    if (reportIntent) {
      const userMsg: Message = { id: Date.now().toString(), content, isUser: true, timestamp: new Date() };
      setMessages(prev => [...prev, userMsg]);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: `Saya akan membuka **Report Generator** untuk Anda. Silakan lengkapi konfigurasi dan klik Generate.\n\n> Laporan yang dihasilkan mencakup KPI, analisis risiko, dan rekomendasi tindakan berdasarkan data real-time.`,
        isUser: false,
        timestamp: new Date(),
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

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">

      {/* ── Sidebar ── */}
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

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* ── Header ── */}
        <header className="shrink-0 h-14 flex items-center justify-between px-4 sm:px-6 bg-card/80 backdrop-blur-md border-b border-border z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" strokeWidth={1.8} />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-sm">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-bold text-foreground tracking-tight leading-none">Agrinas Intelligence</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 leading-none font-medium">Enterprise Analytics Platform</div>
              </div>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* [FIX] Tombol Dashboard */}
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-muted text-muted-foreground border-border hover:bg-muted/80 hover:text-foreground transition-all text-xs font-semibold"
            >
              <LayoutGrid className="w-4 h-4" />
              Dashboard
            </Link>

            <ThemeToggle />

            {/* Report button */}
            <button
              onClick={() => { setReportInitial(undefined); setIsReportPanelOpen(true); }}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 border bg-muted text-muted-foreground border-border hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Generate Laporan"
              aria-label="Generate Laporan"
            >
              <FileText className="w-4 h-4" strokeWidth={1.8} />
            </button>

            <AlertBadge onClick={() => setIsAlertPanelOpen(true)} />
          </div>
        </header>

        {/* ── Message area ── */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-8">

            {isHistoryLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
                <LoaderCircle className="w-7 h-7 text-primary animate-spin" strokeWidth={1.8} />
                <p className="text-sm text-muted-foreground font-medium">Memuat percakapan...</p>
              </div>

            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center min-h-[65vh] pt-10 animate-fade-up">
                <div className="text-center mb-10 space-y-4 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-primary/8 rounded-full border border-primary/15 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-primary" strokeWidth={2} />
                    <span className="text-xs font-semibold text-primary tracking-wide uppercase">AI-Powered Business Intelligence</span>
                  </div>
                  <h2 className="text-[2.35rem] font-bold text-foreground tracking-tight leading-tight text-balance">
                    Selamat datang di<br />
                    <span className="text-primary">Agrinas Intelligence</span>
                  </h2>
                  <p className="text-muted-foreground text-[15px] max-w-sm mx-auto leading-relaxed text-balance">
                    Analisis data operasional, produksi, dan keuangan perkebunan sawit dengan kecerdasan buatan.
                  </p>

                  <div className="flex gap-2">
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card text-foreground text-sm font-semibold hover:bg-muted transition-colors"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      Buka Dashboard
                    </Link>

                    <button
                      onClick={() => { setReportInitial(undefined); setIsReportPanelOpen(true); }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold hover:bg-primary/20 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      Laporan Instan
                    </button>
                  </div>
                </div>

                <SuggestedPrompts onSelect={handleSendMessage} isLoading={isLoading} />
              </div>

            ) : (
              <div className="space-y-5">
                {messages.map(msg => (
                  <div key={msg.id}>
                    <ChatMessage content={msg.content} isUser={msg.isUser} timestamp={msg.timestamp} />
                    {msg.insights && msg.insights.data?.length > 0 && (
                      <div className="ml-11 mt-2">
                        <DataInsights title={msg.insights.title} data={msg.insights.data} type={msg.insights.type} />
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-3 items-start animate-msg-left">
                    <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-sm ring-2 ring-primary/20">
                      <Loader2 className="w-4 h-4 text-primary-foreground animate-spin" strokeWidth={2} />
                    </div>
                    <div className="flex items-center gap-1.5 h-9 px-4 bg-card border border-border rounded-2xl rounded-tl-sm shadow-sm">
                      <span className="typing-dot text-muted-foreground" />
                      <span className="typing-dot text-muted-foreground" />
                      <span className="typing-dot text-muted-foreground" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* ── Input area ── */}
        <div className="shrink-0 border-t border-border bg-background/80 backdrop-blur-md px-4 sm:px-6 py-4">
          <ChatInput
            onSubmit={handleSendMessage}
            isLoading={isLoading}
            placeholder="Tanyakan tentang produksi, performa estate, logistik, atau keuangan..."
          />
        </div>
      </div>

      {/* ── Side panels ── */}
      <AlertToast />

      <AlertPanel
        isOpen={isAlertPanelOpen}
        onClose={() => setIsAlertPanelOpen(false)}
        userId={userId}
        onSendMessage={handleSendMessage}
      />

      <ReportPanel
        isOpen={isReportPanelOpen}
        onClose={() => setIsReportPanelOpen(false)}
        onSendMessage={handleSendMessage}
        initialRequest={reportInitial}
      />
    </div>
  );
}

/* ── Default export with providers ── */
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
