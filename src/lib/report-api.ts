// src/lib/report-api.ts — Enterprise v8.0 (Frontend)
// Features: Strict Schema Payload, Async Unwrapping, Options Fetching

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
// Fallback n8n URL jika direct backend gagal (opsional)
const N8N_BASE = process.env.NEXT_PUBLIC_N8N_REPORT_URL || 'http://localhost:5678/webhook/agrinas-report-v7';

// ── Types ─────────────────────────────────────────────────────────────────────
export type ReportType =
  | 'EXECUTIVE_MONTHLY'
  | 'ESTATE_OPERATIONAL'
  | 'MILL_PERFORMANCE'
  | 'SUPPLY_CHAIN_AUDIT'
  | 'FINANCIAL_REVIEW'
  | 'SENTINEL_DIGEST'
  | 'INTEGRATED_FULL';

export type OutputFormat    = 'PDF_READY' | 'PDF' | 'MARKDOWN' | 'JSON';
export type Confidentiality = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'TOP_SECRET';
export type ReportStatus    = 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED';
export type OverallStatus   = 'GREEN' | 'YELLOW' | 'RED';

export interface ReportRequest {
  reportType:               ReportType;
  startDate:                string;
  endDate:                  string;
  estateId?:                string;
  millId?:                  string;
  regionId?:                string;
  year?:                    number;
  month?:                   number;
  preparedFor?:             string;
  preparedBy?:              string;
  confidentiality?:         Confidentiality;
  includeAnomalies?:        boolean;
  includeRecommendations?:  boolean;
  lookbackDays?:            number;
  outputFormat?:            OutputFormat;
}

// Data Dropdown
export interface ReportOptions {
  estates: { value: string; label: string }[];
  mills:   { value: string; label: string }[];
  regions: { value: string; label: string }[];
}

// Response Structures
export interface GenerateReportResponse {
  success:          boolean;
  report_id?:       string;
  report_type?:     string;
  output_format?:   string;
  overall_status?:  OverallStatus;
  title?:           string;
  period?:          string;
  headline?:        string;
  key_numbers?:     { label: string; value: string; status?: string }[];
  sections_data?:   any[];
  recommendations?: string[];
  anomalies_data?:  any[];
  html_content?:    string | null;
  markdown?:        string | null;
  error?:           string;
  sections?:        number;
  anomalies?:       number;
  page_estimate?:   number;
  file?:            { filename?: string; size_kb?: number; download_url?: string };
  download_url?:    string;
}

// Raw API Response Wrapper
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Async Start Response Data
export interface AsyncStartData {
  reportId: string;
  status: ReportStatus;
  pollUrl?: string;
  downloadUrl?: string | null;
}

// Async Log Data (Polling)
export interface AsyncReportLog {
  reportId:       string;
  status:         ReportStatus;
  errorMessage?:  string;
  downloadUrl?:   string | null;
  report?:        any; // Hasil report jika DONE
}

// ── Validation Metadata ──────────────────────────────────────────────────────
export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  EXECUTIVE_MONTHLY:  'Ringkasan Eksekutif',
  ESTATE_OPERATIONAL: 'Operasional Estate',
  MILL_PERFORMANCE:   'Performa Mill',
  SUPPLY_CHAIN_AUDIT: 'Audit Supply Chain',
  FINANCIAL_REVIEW:   'Review Keuangan',
  SENTINEL_DIGEST:    'Sentinel Digest',
  INTEGRATED_FULL:    'Laporan Terpadu',
};

export const REPORT_REQUIRED_PARAMS: Record<ReportType, string[]> = {
  EXECUTIVE_MONTHLY:  [],
  SENTINEL_DIGEST:    [],
  ESTATE_OPERATIONAL: ['estateId'],
  FINANCIAL_REVIEW:   ['estateId'],
  MILL_PERFORMANCE:   ['millId'],
  SUPPLY_CHAIN_AUDIT: ['regionId'],
  INTEGRATED_FULL:    ['estateId', 'millId', 'regionId'],
};

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Membersihkan payload agar sesuai Schema Backend Strict.
 * Mengubah undefined/null menjadi string kosong "" atau default value.
 */
function cleanPayload(req: ReportRequest): Record<string, any> {
  return {
    reportType:             req.reportType,
    startDate:              req.startDate,
    endDate:                req.endDate,
    year:                   req.year ?? new Date(req.startDate).getFullYear(),
    month:                  req.month ?? 0, // 0 = Full Year

    // FIX: String kosong wajib dikirim jika tidak ada nilai (jangan undefined)
    estateId:               req.estateId?.trim() || "",
    millId:                 req.millId?.trim()   || "",
    regionId:               req.regionId?.trim() || "",

    preparedFor:            req.preparedFor  || 'Board of Directors',
    preparedBy:             req.preparedBy   || 'Agrinas Intelligence System',
    confidentiality:        req.confidentiality || 'CONFIDENTIAL',
    includeAnomalies:       req.includeAnomalies !== false,
    includeRecommendations: req.includeRecommendations !== false,
    lookbackDays:           req.lookbackDays ?? 30,
    outputFormat:           req.outputFormat || 'PDF_READY',
  };
}

async function apiFetch<T>(
  path: string,
  opts?: RequestInit,
  signal?: AbortSignal
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal,
      ...opts,
    });

    let json: any;
    try { json = await res.json(); } catch { json = {}; }

    if (!res.ok) return { success: false, error: json?.error || `HTTP ${res.status}` };
    return json; // Backend returns { success: true, data: T }
  } catch (err: any) {
    if (err?.name === 'AbortError') return { success: false, error: 'Request cancelled' };
    return { success: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export const reportAPI = {
  /** 1. Get Dropdown Options (Estate, Mill, Region) */
  async getOptions() {
    return apiFetch<ReportOptions>('/reports/options');
  },

  /** 2. Generate Report (Sync/Proxy) */
  async generate(
    req: ReportRequest,
    signal?: AbortSignal,
  ): Promise<ApiResponse<GenerateReportResponse>> {
    const body = cleanPayload(req);
    // Jika format PDF atau Integrated, gunakan jalur API langsung (bukan n8n webhook) untuk performa
    const useDirectApi = body.outputFormat === 'PDF' || body.reportType === 'INTEGRATED_FULL';

    if (useDirectApi) {
      // Jika direct API, kita panggil async backend endpoint
      // tapi bungkus supaya terlihat seperti sync response di mata hook lama (jika perlu)
      // atau biarkan hook handle async flow.
      // Di sini kita return standard response.
      return apiFetch<GenerateReportResponse>('/reports/generate', {
        method: 'POST', body: JSON.stringify(body)
      }, signal);
    } else {
      // Call n8n webhook
      try {
        const res = await fetch(N8N_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: signal ?? AbortSignal.timeout(120_000),
        });
        let json: any;
        try { json = await res.json(); } catch { json = {}; }
        if (!res.ok) return { success: false, error: json?.error || `HTTP Error ${res.status}` };
        return { success: json.success ?? true, data: json };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }
  },

  /** 3. Generate Async (Returns ID immediately) */
  async generateAsync(
    req: ReportRequest,
    signal?: AbortSignal
  ): Promise<{ success: boolean; reportId?: string; downloadUrl?: string; error?: string }> {
    const body = cleanPayload(req);

    const res = await apiFetch<AsyncStartData>('/reports/generate-async', {
      method: 'POST', body: JSON.stringify(body)
    }, signal);

    // FIX: Manual unwrapping agar return type sesuai dengan yang diharapkan use-report.ts
    // Backend return: { success: true, data: { reportId: "..." } }
    return {
      success: res.success,
      reportId: res.data?.reportId,
      downloadUrl: res.data?.downloadUrl || undefined,
      error: res.error
    };
  },

  /** 4. Poll Status */
  async pollStatus(reportId: string, signal?: AbortSignal) {
    const attempt = async () => apiFetch<AsyncReportLog>(`/reports/status/${reportId}`, undefined, signal);
    let res = await attempt();
    // Simple retry on network glitch
    if (!res.success && res.error !== 'Request cancelled') {
      await new Promise(r => setTimeout(r, 1000));
      res = await attempt();
    }
    return res;
  },

  /** 5. Download Blob */
  async downloadPdf(reportId: string): Promise<Blob | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/${reportId}/download`, {
        method: 'GET', headers: { Accept: 'application/pdf' },
      });
      if (!res.ok) return null;
      return await res.blob();
    } catch (err) {
      console.error('Download error:', err);
      return null;
    }
  }
};
