// src/hooks/use-alerts.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { alertAPI, type Alert } from '@/lib/alert-api';

interface UseAlertsOptions {
  /** Interval polling dalam ms. Default: 60000 (1 menit). */
  pollInterval?: number;
  /** Matikan polling sepenuhnya. Default: true. */
  enabled?: boolean;
  /** Maksimal gagal berturut-turut sebelum polling dihentikan. Default: 5. */
  maxRetries?: number;
}

interface UseAlertsReturn {
  alerts: Alert[];
  unreadCount: number;
  criticalCount: number;
  isLoading: boolean;
  error: string | null;
  retryCount: number;
  markAsRead: (alertId: string) => Promise<void>;
  deleteAlert: (alertId: string) => Promise<void>;
  dismissAll: () => Promise<void>;
  refreshAlerts: () => void;
}

/**
 * useAlerts — satu-satunya hook yang melakukan polling ke backend.
 *
 * AlertBadge, AlertPanel, dan AlertToast SEMUA harus mendapatkan state ini
 * dari context atau props, BUKAN membuat instance useAlerts sendiri-sendiri.
 * Jika digunakan di banyak tempat, bungkus dengan AlertContext.
 */
export function useAlerts(
  userId: string,
  options: UseAlertsOptions = {}
): UseAlertsReturn {
  const { pollInterval = 60000, enabled = true, maxRetries = 5 } = options;

  const [alerts, setAlerts]       = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const intervalRef   = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef  = useRef(true);
  const isStoppedRef  = useRef(false);

  // ── Fetch ────────────────────────────────────────────────────────────────
  const fetchAlerts = useCallback(async () => {
    if (!userId || !enabled || isStoppedRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await alertAPI.getUnreadAlerts(userId);

      if (!isMountedRef.current) return;

      if (result.success && result.data) {
        setAlerts(result.data);
        setRetryCount(0);
      } else {
        throw new Error(result.error || 'Failed to fetch alerts');
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
      setRetryCount(prev => {
        const next = prev + 1;
        if (next >= maxRetries) {
          console.warn('[useAlerts] Max retries reached, stopping polling.');
          isStoppedRef.current = true;
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
        return next;
      });
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, [userId, enabled, maxRetries]);

  // ── Polling setup ────────────────────────────────────────────────────────
  useEffect(() => {
    isMountedRef.current = true;
    isStoppedRef.current = false;

    if (!enabled) return;

    fetchAlerts();
    intervalRef.current = setInterval(fetchAlerts, pollInterval);

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchAlerts, pollInterval, enabled]);

  // ── Actions ──────────────────────────────────────────────────────────────

  /** Tandai alert sebagai READ (optimistic update). */
  const markAsRead = useCallback(async (alertId: string) => {
    // Optimistic: hapus dari list unread langsung
    setAlerts(prev =>
      prev.map(a =>
        a.id === alertId
          ? { ...a, status: 'READ' as const, readAt: new Date().toISOString() }
          : a
      )
    );

    const result = await alertAPI.markAsRead(alertId);
    if (!result.success) {
      // Rollback jika gagal
      console.error('[useAlerts] markAsRead failed, rolling back:', result.error);
      setAlerts(prev =>
        prev.map(a =>
          a.id === alertId ? { ...a, status: 'PENDING' as const, readAt: undefined } : a
        )
      );
    }
  }, []);

  /** Hapus alert dari list (optimistic update). */
  const deleteAlert = useCallback(async (alertId: string) => {
    const prev = alerts;
    setAlerts(cur => cur.filter(a => a.id !== alertId));

    const result = await alertAPI.deleteAlert(alertId);
    if (!result.success) {
      console.error('[useAlerts] deleteAlert failed, rolling back:', result.error);
      setAlerts(prev);
    }
  }, [alerts]);

  /** Dismiss semua alert unread milik user. */
  const dismissAll = useCallback(async () => {
    const unread = alerts.filter(a => a.status !== 'READ');
    if (unread.length === 0) return;

    // Snapshot untuk rollback
    const snapshot = [...unread];

    // Optimistic: mark semua READ di UI langsung
    setAlerts(prev =>
      prev.map(a =>
        a.status !== 'READ'
          ? { ...a, status: 'READ' as const, readAt: new Date().toISOString() }
          : a
      )
    );

    // ✅ FIX: Kirim alertIds eksplisit (bukan userId) agar backend
    // pasti menemukan alert yang benar — termasuk alert system-wide
    // dari n8n/sentinel yang rule.userId-nya berbeda dengan userId browser.
    const alertIds = unread.map(a => a.id);
    const result = await alertAPI.dismissAlerts(alertIds);

    if (!result.success) {
      console.error('[useAlerts] dismissAll failed, rolling back:', result.error);
      setAlerts(prev =>
        prev.map(a => {
          const original = snapshot.find(u => u.id === a.id);
          return original ? original : a;
        })
      );
    } else {
      const count = result.meta?.dismissedCount ?? alertIds.length;
      console.log(`[useAlerts] dismissAll: ${count} alerts dismissed`);
    }
  }, [alerts]);

  /** Reset error dan paksa fetch ulang. */
  const refreshAlerts = useCallback(() => {
    isStoppedRef.current = false;
    setRetryCount(0);
    setError(null);

    // Restart polling jika sebelumnya berhenti
    if (!intervalRef.current) {
      intervalRef.current = setInterval(fetchAlerts, pollInterval);
    }

    fetchAlerts();
  }, [fetchAlerts, pollInterval]);

  // ── Derived state ────────────────────────────────────────────────────────
  const unreadCount   = alerts.filter(a => a.status !== 'READ').length;
  const criticalCount = alerts.filter(a => a.severity === 'CRITICAL' && a.status !== 'READ').length;

  return {
    alerts,
    unreadCount,
    criticalCount,
    isLoading,
    error,
    retryCount,
    markAsRead,
    deleteAlert,
    dismissAll,
    refreshAlerts,
  };
}
