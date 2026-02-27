// src/hooks/use-report.ts — Enterprise v8.2 (Auto-Download Fix)
'use client';
import { useState, useCallback, useRef, useEffect } from 'react';
import { reportAPI, type ReportRequest, type GenerateReportResponse, type ReportOptions } from '@/lib/report-api';

export type ReportState = 'idle' | 'loading' | 'polling' | 'done' | 'error';

interface UseReportReturn {
  report:       GenerateReportResponse | null;
  state:        ReportState;
  progress:     number;
  error:        string | null;
  reportId:     string | null;
  outputFormat: string | null;

  options:        ReportOptions;
  loadingOptions: boolean;

  generate:     (req: ReportRequest) => Promise<void>;
  reset:        () => void;
  downloadPdf:  () => Promise<void>;
  downloadData: (format?: 'JSON' | 'MARKDOWN' | 'HTML') => void;
  cancel:       () => void;
}

const POLL_MS = 3000;
const MAX_POLLS = 100; // 5 menit

export function useReport(): UseReportReturn {
  const [report, setReport] = useState<GenerateReportResponse | null>(null);
  const [state, setState] = useState<ReportState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<string | null>(null);

  const [options, setOptions] = useState<ReportOptions>({ estates: [], mills: [], regions: [] });
  const [loadingOptions, setLoadingOptions] = useState(false);

  const pollTimer = useRef<NodeJS.Timeout | null>(null);
  const pollCount = useRef(0);
  const abortCtrl = useRef<AbortController | null>(null);
  const lastReq   = useRef<ReportRequest | null>(null);

  // Load Options
  useEffect(() => {
    let mounted = true;
    const loadOptions = async () => {
      setLoadingOptions(true);
      const res = await reportAPI.getOptions();
      if (mounted && res.success && res.data) {
        setOptions(res.data);
      }
      if (mounted) setLoadingOptions(false);
    };
    loadOptions();
    return () => { mounted = false; };
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
      abortCtrl.current?.abort();
    };
  }, []);

  const cancel = useCallback(() => {
    if (pollTimer.current) clearTimeout(pollTimer.current);
    abortCtrl.current?.abort();
    setState((s) => s === 'loading' || s === 'polling' ? 'idle' : s);
  }, []);

  const reset = useCallback(() => {
    cancel();
    setReport(null);
    setState('idle');
    setProgress(0);
    setError(null);
    setReportId(null);
    setOutputFormat(null);
  }, [cancel]);

  // ── POLLING (Untuk Generate Awal) ─────────────────────────────────────────
  const startPolling = useCallback((rid: string) => {
    pollCount.current = 0;
    const poll = async () => {
      pollCount.current++;
      setProgress(p => Math.min(95, p + (95 - p) * 0.1));

      const res = await reportAPI.pollStatus(rid, abortCtrl.current?.signal);

      if (!res.success) {
        if (res.error === 'Request cancelled') return;
        setState('error');
        setError(res.error || 'Gagal mengecek status');
        return;
      }

      const status = res.data?.status;

      if (status === 'DONE') {
        setProgress(100);
        setState('done');
        const rawReport = res.data?.report;
        if (rawReport) {
          setReport(normalizeReport(rawReport));
        }
        return;
      }

      if (status === 'FAILED') {
        setState('error');
        setError(res.data?.errorMessage || 'Server melaporkan kegagalan proses');
        return;
      }

      if (pollCount.current >= MAX_POLLS) {
        setState('error');
        setError('Waktu proses habis (timeout).');
        return;
      }

      pollTimer.current = setTimeout(poll, POLL_MS);
    };
    poll();
  }, []);

  // ── GENERATE ──────────────────────────────────────────────────────────────
  const generate = useCallback(async (req: ReportRequest) => {
    reset();
    abortCtrl.current = new AbortController();
    lastReq.current = req;

    setState('loading');
    setProgress(5);
    setOutputFormat(req.outputFormat || 'PDF_READY');

    try {
      const isAsync = req.reportType === 'INTEGRATED_FULL' || req.outputFormat === 'PDF';

      if (isAsync) {
        const res = await reportAPI.generateAsync(req, abortCtrl.current.signal);
        if (res.success && res.reportId) {
          setReportId(res.reportId);
          setState('polling');
          startPolling(res.reportId);
        } else {
          throw new Error(res.error || 'Gagal memulai proses async');
        }
        return;
      }

      const res = await reportAPI.generate(req, abortCtrl.current.signal);
      if (res.success && res.data) {
        const raw = res.data as any;
        const rid = raw.report_id || raw.reportId || raw.data?.reportId;
        const status = raw.status || raw.data?.status;

        if (rid && (status === 'PENDING' || status === 'PROCESSING')) {
          setReportId(rid);
          setState('polling');
          startPolling(rid);
          return;
        }

        setProgress(100);
        setState('done');
        setReport(normalizeReport(raw));
      } else {
        throw new Error(res.error || 'Gagal generate laporan');
      }

    } catch (err: any) {
      if (err.name === 'AbortError') return;
      setState('error');
      setError(err.message);
    }
  }, [reset, startPolling]);

  // ── DOWNLOAD LOGIC (FIXED) ────────────────────────────────────────────────
  const downloadPdf = useCallback(async () => {
    const rid = reportId || report?.report_id;

    // SKENARIO 1: Format sudah PDF & ID Ada -> Langsung Download
    if (report?.output_format === 'PDF' && rid) {
       try {
         // Indikator loading sementara (opsional, bisa tambahkan state khusus)
         const blob = await reportAPI.downloadPdf(rid);
         if (blob) {
            triggerBlobDownload(blob, `laporan-${rid}.pdf`);
         } else {
            alert("File PDF belum siap atau tidak ditemukan di server.");
         }
       } catch (e: any) {
         console.error(e);
         alert("Gagal download: " + e.message);
       }
       return;
    }

    // SKENARIO 2: Format Preview (PDF_READY) -> Generate PDF, Tunggu, Lalu Download
    if (lastReq.current) {
        // Pindah state ke polling agar user melihat progress
        setState('polling');
        setProgress(10);

        try {
            // 1. Request Generate Ulang dengan format PDF
            const pdfReq = { ...lastReq.current, outputFormat: 'PDF' as const };
            const startRes = await reportAPI.generateAsync(pdfReq);

            if (!startRes.success || !startRes.reportId) {
                throw new Error(startRes.error || "Gagal memulai pembuatan PDF");
            }

            const newRid = startRes.reportId;
            setReportId(newRid);

            // 2. Polling Internal sampai DONE (Tunggu PDF jadi)
            let isDone = false;
            let attempts = 0;

            while (!isDone && attempts < 40) { // Max 2 menit (40 * 3s)
                await new Promise(r => setTimeout(r, 3000));

                // Update progress bar fake
                setProgress(p => Math.min(90, p + 5));

                const pollRes = await reportAPI.pollStatus(newRid);
                const status = pollRes.data?.status;

                if (status === 'DONE') {
                    isDone = true;
                    // Update tampilan data terbaru
                    if (pollRes.data?.report) setReport(normalizeReport(pollRes.data.report));
                } else if (status === 'FAILED') {
                    throw new Error(pollRes.data?.errorMessage || "Gagal membuat PDF di server");
                }
                attempts++;
            }

            if (!isDone) throw new Error("Waktu habis (timeout) saat membuat PDF");

            setProgress(100);

            // 3. Auto Download setelah Selesai
            const blob = await reportAPI.downloadPdf(newRid);
            if (blob) {
                triggerBlobDownload(blob, `laporan-${newRid}.pdf`);
            } else {
                throw new Error("File PDF berhasil dibuat tapi gagal diunduh");
            }

            // Kembalikan ke state done
            setState('done');

        } catch (err: any) {
            setState('done'); // Kembalikan ke done agar tidak stuck di loading
            alert("Gagal memproses PDF: " + err.message);
        }
    }
  }, [report, reportId, lastReq]);

  const downloadData = useCallback((format: 'JSON' | 'MARKDOWN' | 'HTML' = 'JSON') => {
    if (!report) return;
    const rid = report.report_id || 'report';

    let blob: Blob | null = null;
    let ext = '';

    if (format === 'JSON') {
      blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      ext = 'json';
    } else if (format === 'MARKDOWN' && report.markdown) {
      blob = new Blob([report.markdown], { type: 'text/markdown' });
      ext = 'md';
    } else if (format === 'HTML' && report.html_content) {
      blob = new Blob([report.html_content], { type: 'text/html' });
      ext = 'html';
    }

    if (blob) {
      triggerBlobDownload(blob, `${rid}.${ext}`);
    } else {
      alert('Format data tidak tersedia.');
    }
  }, [report]);

  return {
    report, state, progress, error, reportId, outputFormat,
    options, loadingOptions,
    generate, reset, cancel, downloadPdf, downloadData
  };
}

// ─────────────────────────────────────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function normalizeReport(r: any): GenerateReportResponse {
  const root = r.data || r;

  // Normalisasi Data Array vs Angka
  const rawSections = root.sections || root.sections_data || [];
  const rawAnomalies = root.anomalies || root.anomalies_data || root.appendix?.anomalies || [];

  return {
    ...root,
    // Simpan data array ke field khusus
    sections_data: Array.isArray(rawSections) ? rawSections : [],
    anomalies_data: Array.isArray(rawAnomalies) ? rawAnomalies : [],

    // Pastikan field utama UI adalah ANGKA (Count)
    sections: Array.isArray(rawSections) ? rawSections.length : (typeof rawSections === 'number' ? rawSections : 0),
    anomalies: Array.isArray(rawAnomalies) ? rawAnomalies.length : (typeof rawAnomalies === 'number' ? rawAnomalies : 0),

    report_id: root.report_id || root.reportId || root.metadata?.reportId,
    output_format: root.output_format || root.outputFormat,
  };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
