// src/contexts/alert-context.tsx
'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useAlerts } from '@/hooks/use-alerts';
import type { Alert } from '@/lib/alert-api';

// ── Types ────────────────────────────────────────────────────────────────────

interface AlertContextValue {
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

// ── Context ──────────────────────────────────────────────────────────────────

const AlertContext = createContext<AlertContextValue | null>(null);

// ── Provider ─────────────────────────────────────────────────────────────────

interface AlertProviderProps {
  userId: string;
  children: ReactNode;
  /** Interval polling ms. Default: 60000. */
  pollInterval?: number;
}

/**
 * AlertProvider — bungkus satu kali di level ChatPage atau layout.
 *
 * Semua komponen di bawahnya (AlertBadge, AlertPanel, AlertToast)
 * cukup pakai `useAlertContext()` — tidak ada polling ganda.
 */
export function AlertProvider({ userId, children, pollInterval = 60000 }: AlertProviderProps) {
  const alertState = useAlerts(userId, { pollInterval, enabled: !!userId });

  return (
    <AlertContext.Provider value={alertState}>
      {children}
    </AlertContext.Provider>
  );
}

// ── Consumer hook ─────────────────────────────────────────────────────────────

export function useAlertContext(): AlertContextValue {
  const ctx = useContext(AlertContext);
  if (!ctx) {
    throw new Error('useAlertContext must be used inside <AlertProvider>');
  }
  return ctx;
}
