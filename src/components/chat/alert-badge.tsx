'use client';

import { Bell, WifiOff, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAlertContext } from '@/contexts/alert-context';

interface AlertBadgeProps {
  onClick: () => void;
}

export function AlertBadge({ onClick }: AlertBadgeProps) {
  const { unreadCount, criticalCount, error, retryCount, refreshAlerts } = useAlertContext();

  const hasError    = !!error && retryCount >= 3;
  const hasAlerts   = unreadCount > 0 && !hasError;
  const hasCritical = criticalCount > 0 && !hasError;

  const handleClick = () => {
    onClick();
    setTimeout(refreshAlerts, 300);
  };

  return (
    <button
      onClick={hasError ? refreshAlerts : handleClick}
      className={cn(
        'relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200',
        'border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        hasError
          ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/20 dark:text-amber-400'
          : hasCritical
          ? 'bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/20 dark:text-red-400'
          : hasAlerts
          ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/20 dark:text-amber-400'
          : 'bg-muted text-muted-foreground border-border hover:bg-muted/80 hover:text-foreground'
      )}
      title={hasError ? `Connection error — retry (${retryCount}x)` : `${unreadCount} unread alerts`}
      aria-label={hasError ? 'Alert service error' : `${unreadCount} unread alerts`}
    >
      {hasError ? (
        <WifiOff className="w-4 h-4" strokeWidth={1.8} />
      ) : (
        <Bell className={cn('w-4 h-4', hasCritical && 'animate-bounce')} strokeWidth={1.8} />
      )}

      {/* Unread badge */}
      {hasAlerts && (
        <span className={cn(
          'absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1',
          'text-white text-[9px] font-bold rounded-full',
          'flex items-center justify-center border-2 border-background',
          hasCritical ? 'bg-red-500 animate-pulse' : 'bg-amber-500'
        )}>
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}

      {/* Error dot */}
      {hasError && (
        <AlertCircle className="absolute -top-1 -right-1 w-3.5 h-3.5 text-amber-500 bg-background rounded-full" />
      )}
    </button>
  );
}
