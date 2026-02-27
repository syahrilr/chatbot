// src/lib/alert-api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface Alert {
  id: string;
  ruleId: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  metadata: any;
  status: 'PENDING' | 'SENT' | 'READ' | 'DISMISSED';
  sentAt: string;
  readAt?: string;
  rule?: {
    entityType: string;
    entityId: string;
    metric: string;
    userId: string;
  };
}

export interface AlertRule {
  id: string;
  userId: string;
  sessionId: string;
  ruleType: 'THRESHOLD' | 'ANOMALY' | 'TREND' | 'PREDICTIVE';
  entityType: 'ESTATE' | 'MILL' | 'REGION' | 'BLOCK';
  entityId: string;
  metric: string;
  condition: string;
  threshold: number;
  // ✅ severity dihapus — field ini tidak ada di AlertRule schema backend
  isActive: boolean;
  createdAt: string;
  lastChecked?: string;
}

export interface AlertStats {
  rules: { total: number; active: number; inactive: number };
  alerts: { total: number; pending: number; critical: number };
}

// ── Helper internal ────────────────────────────────────────────────────────────
async function apiFetch<T = any>(
  path: string,
  options?: RequestInit
): Promise<{ success: boolean; data?: T; error?: string; meta?: any }> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    // Coba parse JSON meski response tidak ok, untuk ambil error message
    let json: any;
    try { json = await res.json(); } catch { json = {}; }

    if (!res.ok) {
      return {
        success: false,
        error: json?.error || `HTTP ${res.status}`,
        data: undefined,
      };
    }

    return json;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    console.error(`[alertAPI] ${path}:`, message);
    return { success: false, error: message };
  }
}

// ── Public API ────────────────────────────────────────────────────────────────
export const alertAPI = {

  /**
   * GET /alerts?unreadOnly=true&userId=...
   * Ambil alert yang belum dibaca (status PENDING atau SENT).
   * ✅ Endpoint sebelumnya /alerts/unread sudah dihapus di backend.
   */
  async getUnreadAlerts(userId?: string) {
    // ✅ FIX: Tidak kirim userId saat unreadOnly=true.
    // Alert sistem (dari n8n/sentinel) dibuat via fallbackRule yang userId-nya
    // berbeda dengan user yang login. Kirim userId hanya jika ingin filter
    // per-user secara eksplisit (unreadOnly=false).
    const params = new URLSearchParams({ unreadOnly: 'true', limit: '50' });
    // userId sengaja TIDAK di-set agar semua alert system-wide terlihat
    return apiFetch<Alert[]>(`/alerts?${params}`);
  },

  /**
   * GET /alerts?userId=...&status=...&severity=...
   * Ambil semua alert dengan filter opsional.
   */
  async getAlerts(params: {
    userId?: string;
    status?: string;
    severity?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    const q = new URLSearchParams();
    if (params.userId)   q.set('userId',   params.userId);
    if (params.status)   q.set('status',   params.status);
    if (params.severity) q.set('severity', params.severity);
    if (params.limit)    q.set('limit',    String(params.limit));
    if (params.offset)   q.set('offset',   String(params.offset));
    return apiFetch<Alert[]>(`/alerts?${q}`);
  },

  /**
   * GET /alerts/rules/list
   * Ambil semua alert rules.
   * ✅ Endpoint sebelumnya /alerts/rules (GET) tidak ada — hanya POST untuk create.
   */
  async getUserRules(userId?: string, includeInactive = false) {
    // ✅ FIX: Ambil SEMUA rules tanpa filter userId.
    // Rules dibuat oleh berbagai sumber (user chat, n8n, system).
    // Panel menampilkan semua rule agar admin bisa manage semuanya.
    const result = await apiFetch<AlertRule[]>('/alerts/rules/list');
    if (result.success && result.data && !includeInactive) {
      result.data = result.data.filter(r => r.isActive);
    }
    return result;
  },

  /**
   * GET /alerts/stats
   */
  async getStats() {
    return apiFetch<AlertStats>('/alerts/stats');
  },

  /**
   * GET /alerts/digest?userId=...&period=...
   */
  async getDigest(userId: string, period: 'DAILY' | 'WEEKLY' | 'MONTHLY' = 'DAILY') {
    return apiFetch(`/alerts/digest?userId=${userId}&period=${period}`);
  },

  /**
   * PATCH /alerts/:id/read
   */
  async markAsRead(alertId: string) {
    return apiFetch(`/alerts/${alertId}/read`, { method: 'PATCH' });
  },

  /**
   * POST /alerts/dismiss
   * Dismiss satu atau banyak alert sekaligus.
   * ✅ Endpoint sebelumnya /alerts/dismiss-all tidak ada.
   */
  async dismissAlerts(alertIds: string[]) {
    return apiFetch('/alerts/dismiss', {
      method: 'POST',
      body: JSON.stringify({ alertIds }),
    });
  },

  /**
   * POST /alerts/dismiss — dismiss semua alert milik userId
   */
  async dismissAllAlerts(userId: string) {
    // ✅ FIX: Kirim dismissAll:true alih-alih userId.
    // Backend akan dismiss semua PENDING/SENT tanpa filter userId,
    // sehingga alert system-wide dari n8n/sentinel juga ter-dismiss.
    return apiFetch('/alerts/dismiss', {
      method: 'POST',
      body: JSON.stringify({ dismissAll: true }),
    });
  },

  /**
   * DELETE /alerts/:id
   */
  async deleteAlert(alertId: string) {
    return apiFetch(`/alerts/${alertId}`, { method: 'DELETE' });
  },

  /**
   * POST /alerts/rules
   */
  async createRule(rule: Omit<AlertRule, 'id' | 'createdAt' | 'lastChecked'>) {
    return apiFetch<AlertRule>('/alerts/rules', {
      method: 'POST',
      body: JSON.stringify(rule),
    });
  },

  /**
   * PATCH /alerts/rules/:id/toggle
   */
  async toggleRuleStatus(ruleId: string, isActive: boolean) {
    return apiFetch(`/alerts/rules/${ruleId}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  /**
   * DELETE /alerts/rules/:id
   */
  async deleteRule(ruleId: string) {
    return apiFetch(`/alerts/rules/${ruleId}`, { method: 'DELETE' });
  },

  /**
   * POST /alerts/detect-anomalies
   */
  async detectAnomalies(params: {
    entityType: string;
    entityId?: string;
    lookbackDays?: number;
    sensitivity?: number;
    metrics?: string[];
  }) {
    return apiFetch('/alerts/detect-anomalies', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  /**
   * POST /alerts/run-check
   * Trigger scheduled alert check secara manual.
   */
  async runCheck() {
    return apiFetch('/alerts/run-check', { method: 'POST' });
  },
};
