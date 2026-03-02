'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X, Bell, Plus, Trash2, AlertCircle, CheckCircle,
  Loader2, RefreshCw, ToggleLeft, ToggleRight,
  AlertTriangle, Info, Zap, ChevronDown, MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { alertAPI, type AlertRule } from '@/lib/alert-api';
import { useAlertContext } from '@/contexts/alert-context';

interface AlertPanelProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onSendMessage: (message: string) => void;
}

function SeverityIcon({ severity, className }: { severity: string; className?: string }) {
  if (severity === 'CRITICAL') return <Zap className={cn('w-3.5 h-3.5', className)} />;
  if (severity === 'WARNING')  return <AlertTriangle className={cn('w-3.5 h-3.5', className)} />;
  return <Info className={cn('w-3.5 h-3.5', className)} />;
}

const SEV = {
  CRITICAL: {
    bar:     'bg-red-500',
    badge:   'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20',
    icon:    'text-red-500',
    glow:    'shadow-[inset_0_0_0_1px_rgba(239,68,68,0.15)]',
    bg:      'hover:bg-red-500/4',
  },
  WARNING: {
    bar:     'bg-amber-500',
    badge:   'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
    icon:    'text-amber-500',
    glow:    'shadow-[inset_0_0_0_1px_rgba(245,158,11,0.15)]',
    bg:      'hover:bg-amber-500/4',
  },
  INFO: {
    bar:     'bg-blue-500',
    badge:   'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20',
    icon:    'text-blue-500',
    glow:    'shadow-[inset_0_0_0_1px_rgba(59,130,246,0.15)]',
    bg:      'hover:bg-blue-500/4',
  },
} as const;

function ExpandSection({ open, children }: { open: boolean; children: React.ReactNode }) {
  const ref             = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    setHeight(open ? ref.current.scrollHeight : 0);
  }, [open, children]);

  return (
    <div style={{ height: open ? height : 0, overflow: 'hidden', transition: 'height 0.26s cubic-bezier(0.16,1,0.3,1)' }}>
      <div ref={ref}>{children}</div>
    </div>
  );
}

interface AlertItemProps {
  alert: any;
  isRead?: boolean;
  onMarkRead: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onAskAI: (message: string) => void;
  onClose: () => void;
  busy: boolean;
}

function AlertItem({ alert, isRead, onMarkRead, onDelete, onAskAI, onClose, busy }: AlertItemProps) {
  const [expanded, setExpanded] = useState(false);
  const s = SEV[alert.severity as keyof typeof SEV] ?? SEV.INFO;

  const fmt = (d: string) =>
    new Date(d).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  const handleClick = () => {
    if (busy) return;
    if (!isRead) onMarkRead(alert.id);
    setExpanded(e => !e);
  };

  return (
    <div className={cn(
      'relative rounded-xl border border-border bg-card overflow-hidden transition-all duration-200',
      !isRead && s.glow,
      busy && 'opacity-50 pointer-events-none',
    )}>
      {/* Left severity bar */}
      <div className={cn('absolute left-0 top-0 bottom-0 w-0.75', s.bar)} />

      {/* Summary row */}
      <button
        onClick={handleClick}
        className={cn(
          'w-full text-left pl-4 pr-3 py-3.5 transition-colors duration-150',
          isRead ? 'opacity-55 hover:opacity-75' : s.bg,
        )}
      >
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 shrink-0">
            {busy
              ? <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
              : <SeverityIcon severity={alert.severity} className={s.icon} />
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
              <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider', s.badge)}>
                {alert.severity}
              </span>
              {alert.rule && (
                <span className="text-[10px] text-muted-foreground font-medium">
                  {alert.rule.entityType} · {alert.rule.metric}
                </span>
              )}
              {!isRead && (
                <span className="ml-auto text-[9px] font-extrabold text-primary uppercase tracking-wide">New</span>
              )}
            </div>
            <p className={cn('text-[12.5px] font-medium text-foreground leading-snug', !expanded && 'line-clamp-2')}>
              {alert.message}
            </p>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[10px] text-muted-foreground/50 tabular-nums">{fmt(alert.sentAt)}</span>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground/40">
                <span>{expanded ? 'Tutup' : 'Lihat detail'}</span>
                <ChevronDown className={cn('w-3 h-3 transition-transform duration-200', expanded && 'rotate-180')} />
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* Expanded detail */}
      <ExpandSection open={expanded}>
        <div className="border-t border-border/50 bg-muted/20">
          <div className="px-4 pt-3.5 pb-2">
            <p className="text-[12.5px] text-foreground/85 leading-relaxed">{alert.message}</p>
          </div>

          {alert.metadata?.recommendedAction && (
            <div className="mx-4 mb-3 px-3 py-2.5 bg-primary/5 border border-primary/15 rounded-xl">
              <p className="text-[9.5px] font-bold text-primary uppercase tracking-wider mb-1">💡 Rekomendasi</p>
              <p className="text-[12px] text-foreground/80 leading-relaxed italic">{alert.metadata.recommendedAction}</p>
            </div>
          )}

          {(alert.rule || alert.metadata) && (
            <div className="mx-4 mb-3 grid grid-cols-2 gap-1.5">
              {[
                alert.rule?.entityType && { label: 'Domain',      value: alert.rule.entityType },
                alert.rule?.metric     && { label: 'Metric',      value: alert.rule.metric },
                alert.metadata?.currentValue !== undefined && { label: 'Nilai Aktual', value: alert.metadata.currentValue },
                alert.rule?.threshold  !== undefined && { label: 'Threshold',   value: alert.rule.threshold },
              ].filter(Boolean).map((item: any, i) => (
                <div key={i} className="px-2.5 py-2 bg-card border border-border rounded-lg">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide mb-0.5">{item.label}</p>
                  <p className="text-[11.5px] font-semibold text-foreground tabular-nums">{item.value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 px-4 pb-3.5">
            <button
              onClick={e => { e.stopPropagation(); onAskAI(`Analisis lebih lanjut alert ini: "${alert.message}". Berikan rekomendasi tindakan konkret.`); onClose(); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-primary text-primary-foreground text-[11.5px] font-semibold hover:opacity-90 transition-opacity shadow-sm shadow-primary/20"
            >
              <MessageSquare className="w-3 h-3" /> Tanya AI
            </button>
            <button
              onClick={e => { e.stopPropagation(); onDelete(alert.id); }}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-border text-[11.5px] font-semibold text-destructive hover:bg-destructive/8 transition-colors"
            >
              <Trash2 className="w-3 h-3" /> Hapus
            </button>
          </div>
        </div>
      </ExpandSection>
    </div>
  );
}

export function AlertPanel({ isOpen, onClose, userId, onSendMessage }: AlertPanelProps) {
  const [activeTab, setActiveTab] = useState<'alerts' | 'rules'>('alerts');
  const {
    alerts, unreadCount, isLoading: alertsLoading,
    error: alertsError, markAsRead, deleteAlert, dismissAll, refreshAlerts,
  } = useAlertContext();
  const [rules, setRules]               = useState<AlertRule[]>([]);
  const [rulesLoading, setRulesLoading] = useState(false);
  const [rulesError, setRulesError]     = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const fetchRules = useCallback(async () => {
    setRulesLoading(true); setRulesError(null);
    try {
      const r = await alertAPI.getUserRules(userId, true);
      if (r.success && r.data) setRules(r.data);
      else throw new Error(r.error || 'Failed');
    } catch (e) { setRulesError(e instanceof Error ? e.message : 'Error'); }
    finally { setRulesLoading(false); }
  }, [userId]);

  useEffect(() => { if (isOpen && activeTab === 'rules') fetchRules(); }, [isOpen, activeTab, fetchRules]);
  useEffect(() => { if (isOpen) refreshAlerts(); }, [isOpen]); // eslint-disable-line

  const withProcessing = async (id: string, fn: () => Promise<void>) => {
    setProcessingIds(p => new Set(p).add(id));
    try { await fn(); } finally {
      setProcessingIds(p => { const s = new Set(p); s.delete(id); return s; });
    }
  };

  const unreadAlerts = alerts.filter(a => a.status !== 'READ');
  const readAlerts   = alerts.filter(a => a.status === 'READ');

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[3px]" onClick={onClose} />

      <div className="fixed top-0 right-0 h-full w-full max-w-sm z-50 flex flex-col bg-card border-l border-border shadow-2xl" style={{
        animation: 'slideInRight 0.28s cubic-bezier(0.16,1,0.3,1)',
      }}>
        <style>{`@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/25">
              <Bell className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-foreground">Alert Center</h2>
              <p className="text-[10.5px] text-muted-foreground mt-0.5">
                {unreadCount > 0 ? `${unreadCount} belum dibaca` : 'Semua sudah dibaca'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost" size="icon"
              onClick={() => activeTab === 'alerts' ? refreshAlerts() : fetchRules()}
              disabled={alertsLoading || rulesLoading}
              className="w-8 h-8 rounded-xl text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={cn('w-3.5 h-3.5', (alertsLoading || rulesLoading) && 'animate-spin')} />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="w-8 h-8 rounded-xl text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-muted/20 border-b border-border shrink-0">
          {(['alerts', 'rules'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 py-3 text-[12px] font-semibold transition-colors relative capitalize',
                activeTab === tab ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/70',
              )}
            >
              {tab === 'alerts'
                ? `Alerts${unreadCount > 0 ? ` (${unreadCount})` : ''}`
                : `Rules (${rules.length})`}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-[25%] right-[25%] h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2">

          {/* ALERTS TAB */}
          {activeTab === 'alerts' && (
            <>
              {alertsError && (
                <div className="p-3.5 bg-destructive/8 border border-destructive/20 rounded-xl flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-[12px] font-semibold text-destructive">Gagal memuat</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{alertsError}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={refreshAlerts} className="text-[11px] h-7 text-destructive hover:bg-destructive/10">Retry</Button>
                </div>
              )}

              {alertsLoading && alerts.length === 0 && (
                <div className="flex justify-center py-14">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                </div>
              )}

              {!alertsLoading && alerts.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                  </div>
                  <p className="text-[13px] font-bold text-foreground">Tidak ada alert</p>
                  <p className="text-[12px] text-muted-foreground mt-1">Sistem berjalan normal</p>
                </div>
              )}

              {unreadAlerts.length > 0 && (
                <div className="flex items-center justify-between px-1 py-1">
                  <p className="text-[11.5px] font-bold text-foreground">{unreadAlerts.length} belum dibaca</p>
                  <button
                    onClick={async () => { if (!window.confirm('Tandai semua sebagai dibaca?')) return; await dismissAll(); }}
                    className="text-[11px] font-semibold text-primary hover:text-primary/80 transition-colors"
                  >
                    Dismiss semua
                  </button>
                </div>
              )}

              {unreadAlerts.map(alert => (
                <AlertItem key={alert.id} alert={alert} isRead={false}
                  onMarkRead={id => withProcessing(id, () => markAsRead(id))}
                  onDelete={id => withProcessing(id, () => deleteAlert(id))}
                  onAskAI={onSendMessage} onClose={onClose}
                  busy={processingIds.has(alert.id)} />
              ))}

              {readAlerts.length > 0 && (
                <div className="pt-2">
                  <p className="text-[9.5px] font-extrabold text-muted-foreground uppercase tracking-[0.12em] px-1 mb-2">
                    Sudah dibaca ({readAlerts.length})
                  </p>
                  <div className="space-y-2">
                    {readAlerts.map(alert => (
                      <AlertItem key={alert.id} alert={alert} isRead
                        onMarkRead={id => withProcessing(id, () => markAsRead(id))}
                        onDelete={id => withProcessing(id, () => deleteAlert(id))}
                        onAskAI={onSendMessage} onClose={onClose}
                        busy={processingIds.has(alert.id)} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* RULES TAB */}
          {activeTab === 'rules' && (
            <>
              <button
                onClick={() => { onClose(); onSendMessage('Buatkan alert monitoring untuk produksi estate kami'); }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-primary-foreground text-[12.5px] font-bold rounded-xl hover:opacity-90 transition-opacity shadow-sm shadow-primary/20"
              >
                <Plus className="w-4 h-4" /> Buat Alert Rule via AI
              </button>

              {rulesError && (
                <div className="p-3.5 bg-destructive/8 border border-destructive/20 rounded-xl flex justify-between items-center">
                  <span className="text-[12px] text-destructive">{rulesError}</span>
                  <Button variant="ghost" size="sm" onClick={fetchRules} className="text-[11px] h-7 text-destructive">Retry</Button>
                </div>
              )}

              {rulesLoading && <div className="flex justify-center py-14"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>}

              {!rulesLoading && rules.length === 0 && (
                <div className="text-center py-14">
                  <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                    <Bell className="w-5 h-5 text-muted-foreground/35" />
                  </div>
                  <p className="text-[13px] font-bold text-foreground">Belum ada rule</p>
                  <p className="text-[12px] text-muted-foreground mt-1">Buat rule monitoring via AI chat</p>
                </div>
              )}

              {rules.map(rule => {
                const busy = processingIds.has(rule.id);
                return (
                  <div key={rule.id} className={cn('p-4 rounded-xl border border-border bg-card transition-all', busy && 'opacity-50 pointer-events-none')}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="text-[12.5px] font-bold text-foreground">{rule.entityType} — {rule.metric}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">Alert ketika {rule.condition} {rule.threshold}</p>
                        {rule.entityId && rule.entityId !== 'ALL' && (
                          <p className="text-[10px] text-muted-foreground/50 mt-0.5">{rule.entityId}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        <Button variant="ghost" size="icon"
                          onClick={() => withProcessing(rule.id, async () => {
                            const prev = [...rules];
                            setRules(r => r.map(x => x.id === rule.id ? { ...x, isActive: !rule.isActive } : x));
                            const res = await alertAPI.toggleRuleStatus(rule.id, !rule.isActive);
                            if (!res.success) setRules(prev);
                          })}
                          disabled={busy}
                          className="w-8 h-8 rounded-xl hover:bg-accent text-muted-foreground hover:text-foreground"
                        >
                          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : rule.isActive ? <ToggleRight className="w-5 h-5 text-primary" /> : <ToggleLeft className="w-5 h-5" />}
                        </Button>
                        <Button variant="ghost" size="icon"
                          onClick={async () => {
                            if (!window.confirm('Hapus rule ini?')) return;
                            const prev = [...rules];
                            setRules(r => r.filter(x => x.id !== rule.id));
                            const res = await alertAPI.deleteRule(rule.id);
                            if (!res.success) setRules(prev);
                          }}
                          disabled={busy}
                          className="w-8 h-8 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <span className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold',
                      rule.isActive
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-muted text-muted-foreground',
                    )}>
                      <div className={cn('w-1.5 h-1.5 rounded-full', rule.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/40')} />
                      {rule.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border bg-muted/10 shrink-0">
          <p className="text-[10.5px] text-muted-foreground/50 text-center">
            {activeTab === 'alerts'
              ? 'Klik untuk expand detail · Tap "Tanya AI" untuk analisis'
              : 'Buat & kelola rule monitoring via AI chat'}
          </p>
        </div>
      </div>
    </>
  );
}
