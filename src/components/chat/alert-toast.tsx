'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAlertContext } from '@/contexts/alert-context';
import type { Alert } from '@/lib/alert-api';

const MAX_STORED_IDS = 200;
const MAX_TOASTS_PER_CYCLE = 3;

export function AlertToast() {
  const { alerts } = useAlertContext();
  const shownIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!alerts.length) return;

    const newToShow = alerts
      .filter(
        (a: Alert) =>
          a.status === 'PENDING' && !shownIdsRef.current.has(a.id)
      )
      .slice(0, MAX_TOASTS_PER_CYCLE);

    if (newToShow.length === 0) return;

    newToShow.forEach((alert: Alert) => {
      // Tandai sudah ditampilkan
      shownIdsRef.current.add(alert.id);

      // Jaga ukuran Set agar tidak tumbuh tak terbatas
      if (shownIdsRef.current.size > MAX_STORED_IDS) {
        const first = shownIdsRef.current.values().next().value;
        if (first) shownIdsRef.current.delete(first);
      }

      // Bangun konten toast
      const entityInfo = alert.rule
        ? `${alert.rule.entityType} · ${alert.rule.metric}`
        : null;

      const description = entityInfo
        ? `${alert.message}\n${entityInfo}`
        : alert.message;

      const toastOptions = {
        description,
        duration: alert.severity === 'CRITICAL' ? 10000 : 7000,
        // Tambahkan action dismiss jika severity CRITICAL
        ...(alert.severity === 'CRITICAL' && {
          action: {
            label: 'Lihat',
            onClick: () => {
              // Trigger buka alert panel — bisa dikembangkan dengan event/callback
              window.dispatchEvent(new CustomEvent('open-alert-panel'));
            },
          },
        }),
      };

      if (alert.severity === 'CRITICAL') {
        toast.error(`🚨 ${alert.severity} Alert`, toastOptions);
      } else if (alert.severity === 'WARNING') {
        toast.warning(`⚠️ ${alert.severity} Alert`, toastOptions);
      } else {
        toast.info(`ℹ️ ${alert.severity} Alert`, toastOptions);
      }
    });
  }, [alerts]); // Berjalan setiap kali alerts berubah dari context

  return null;
}
