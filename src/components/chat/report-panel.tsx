'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  X, FileText, Download, RefreshCw, Loader2,
  ChevronDown, CheckCircle, AlertTriangle,
  Building2, Cog, TruckIcon, DollarSign,
  Shield, LayoutDashboard, BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useReport } from '@/hooks/use-report';
import {
  type ReportType, type OutputFormat, type ReportRequest,
  REPORT_TYPE_LABELS, REPORT_REQUIRED_PARAMS,
} from '@/lib/report-api';

interface ReportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMessage?: (message: string) => void;
  initialRequest?: Partial<ReportRequest>;
}

const REPORT_ICONS: Record<ReportType, React.ElementType> = {
  EXECUTIVE_MONTHLY:  LayoutDashboard,
  ESTATE_OPERATIONAL: Building2,
  MILL_PERFORMANCE:   Cog,
  SUPPLY_CHAIN_AUDIT: TruckIcon,
  FINANCIAL_REVIEW:   DollarSign,
  SENTINEL_DIGEST:    Shield,
  INTEGRATED_FULL:    BarChart3,
};

// Per-type accent colors
const REPORT_COLORS: Record<ReportType, string> = {
  EXECUTIVE_MONTHLY:  '#10b981',
  ESTATE_OPERATIONAL: '#3b82f6',
  MILL_PERFORMANCE:   '#f59e0b',
  SUPPLY_CHAIN_AUDIT: '#14b8a6',
  FINANCIAL_REVIEW:   '#8b5cf6',
  SENTINEL_DIGEST:    '#ef4444',
  INTEGRATED_FULL:    '#6366f1',
};

function SelectField({ label, value, onChange, options, placeholder, required, disabled }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            'w-full appearance-none rounded-xl border border-input bg-background px-3 py-2.5 text-[12.5px]',
            'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40',
            value === '' ? 'text-muted-foreground' : 'text-foreground',
          )}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <ChevronDown className="absolute right-3 top-3 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

export function ReportPanel({ isOpen, onClose, onSendMessage, initialRequest }: ReportPanelProps) {
  const {
    report, state, progress, error,
    options, loadingOptions,
    outputFormat: activeFormat,
    generate, reset, downloadPdf, downloadData,
  } = useReport();

  const [reportType,    setReportType]    = useState<ReportType>('EXECUTIVE_MONTHLY');
  const [startDate,     setStartDate]     = useState(new Date().toISOString().slice(0, 7) + '-01');
  const [endDate,       setEndDate]       = useState(new Date().toISOString().slice(0, 10));
  const [outputFormat,  setOutputFormat]  = useState<OutputFormat>('PDF_READY');
  const [estateId,      setEstateId]      = useState('');
  const [millId,        setMillId]        = useState('');
  const [regionId,      setRegionId]      = useState('');
  const [showPreview,   setShowPreview]   = useState(false);

  useEffect(() => {
    if (isOpen && initialRequest) {
      if (initialRequest.reportType) setReportType(initialRequest.reportType);
      if (initialRequest.estateId)   setEstateId(initialRequest.estateId);
      if (initialRequest.millId)     setMillId(initialRequest.millId);
      if (initialRequest.regionId)   setRegionId(initialRequest.regionId);
      if (state === 'done' || error)  reset();
    }
  }, [isOpen, initialRequest]);

  const requiredParams  = REPORT_REQUIRED_PARAMS[reportType];
  const isFormValid     = useMemo(() => {
    if (requiredParams.includes('estateId') && !estateId) return false;
    if (requiredParams.includes('millId')   && !millId)   return false;
    if (requiredParams.includes('regionId') && !regionId) return false;
    return true;
  }, [reportType, estateId, millId, regionId, requiredParams]);

  const effectiveFormat = activeFormat || outputFormat;
  const isPdfReady      = effectiveFormat === 'PDF_READY';
  const isConverting    = state === 'polling' && report !== null;

  const handleGenerate = () =>
    generate({ reportType, startDate, endDate, outputFormat, estateId, millId, regionId });

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[3px]" onClick={onClose} />
      <div
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-background border-l border-border shadow-2xl flex flex-col"
        style={{ animation: 'slideInRight 0.28s cubic-bezier(0.16,1,0.3,1)' }}
      >
        <style>{`@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0 bg-card/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/25">
              <FileText className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-foreground">Generate Laporan</h2>
              <p className="text-[10px] text-muted-foreground mt-0.5">Agrinas Enterprise Analytics</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl h-8 w-8 text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* ── Success state ── */}
          {(state === 'done' || isConverting) && report ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
                <div className="p-4 border-b border-border bg-muted/20 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-[12.5px] font-bold">Laporan Siap</span>
                  </div>
                  <span className="text-[9.5px] font-bold font-mono bg-background border border-border px-2 py-0.5 rounded-lg text-muted-foreground">
                    {effectiveFormat}
                  </span>
                </div>
                <div className="p-4 space-y-3">
                  <h3 className="text-[13px] font-bold text-foreground leading-tight">{report.title}</h3>
                  <div className="flex gap-3 text-[11px] text-muted-foreground font-medium">
                    <span>📄 {report.sections || 0} Bagian</span>
                    <span>⚠️ {report.anomalies || 0} Anomali</span>
                  </div>
                </div>
                <div className="p-3 bg-muted/10 border-t border-border flex gap-2">
                  <Button className="flex-1 h-8 text-[12px] font-semibold rounded-xl" onClick={downloadPdf} disabled={isConverting}>
                    {isConverting
                      ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Memproses...</>
                      : <><Download className="w-3.5 h-3.5 mr-1.5" /> {isPdfReady ? 'Download PDF' : 'Simpan File'}</>}
                  </Button>
                  {isPdfReady && (
                    <Button variant="outline" className="h-8 px-3 text-[12px] rounded-xl" onClick={() => setShowPreview(!showPreview)} disabled={isConverting}>
                      {showPreview ? 'Tutup' : 'Preview'}
                    </Button>
                  )}
                </div>
                {showPreview && report.html_content && !isConverting && (
                  <div className="border-t h-80 w-full bg-white">
                    <iframe srcDoc={report.html_content} className="w-full h-full" title="Preview" />
                  </div>
                )}
              </div>
            </div>

          ) : (
            /* ── Form ── */
            <div className="space-y-6">

              {/* Report type selector */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">Tipe Laporan</label>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(REPORT_TYPE_LABELS) as ReportType[]).map(type => {
                    const Icon    = REPORT_ICONS[type];
                    const color   = REPORT_COLORS[type];
                    const active  = reportType === type;
                    return (
                      <button
                        key={type}
                        onClick={() => setReportType(type)}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150',
                          active
                            ? 'border-primary/30 bg-primary/5 shadow-sm'
                            : 'border-border hover:bg-muted/40 hover:border-border/70',
                        )}
                        style={active ? { boxShadow: `0 0 0 1px ${color}22` } : {}}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            background: active ? color + '20' : 'var(--muted)',
                            color:       active ? color       : 'var(--muted-foreground)',
                          }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className={cn(
                          'text-[12.5px] font-semibold transition-colors',
                          active ? 'text-foreground' : 'text-muted-foreground',
                        )}>
                          {REPORT_TYPE_LABELS[type]}
                        </span>
                        {active && (
                          <div className="ml-auto w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: color + '20' }}>
                            <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date range */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Tanggal Mulai', value: startDate, set: setStartDate },
                  { label: 'Tanggal Selesai', value: endDate, set: setEndDate },
                ].map(({ label, value, set }) => (
                  <div key={label} className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</label>
                    <input
                      type="date" value={value} onChange={e => set(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-[12.5px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
                    />
                  </div>
                ))}
              </div>

              {/* Required params */}
              {requiredParams.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    <AlertTriangle className="w-3 h-3" /> Parameter Wajib
                  </div>
                  {requiredParams.includes('estateId') && (
                    <SelectField label="Pilih Estate" required value={estateId} onChange={setEstateId}
                      options={options.estates} placeholder={loadingOptions ? "Memuat..." : "Pilih Estate..."} disabled={loadingOptions} />
                  )}
                  {requiredParams.includes('millId') && (
                    <SelectField label="Pilih Pabrik" required value={millId} onChange={setMillId}
                      options={options.mills} placeholder={loadingOptions ? "Memuat..." : "Pilih Mill..."} disabled={loadingOptions} />
                  )}
                  {requiredParams.includes('regionId') && (
                    <SelectField label="Pilih Wilayah" required value={regionId} onChange={setRegionId}
                      options={options.regions} placeholder={loadingOptions ? "Memuat..." : "Pilih Region..."} disabled={loadingOptions} />
                  )}
                </div>
              )}

              {/* Output format */}
              <div className="space-y-2">
                <label className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest">Format Output</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'PDF_READY', label: 'Preview PDF' },
                    { value: 'PDF',       label: 'File PDF' },
                  ].map(f => (
                    <button
                      key={f.value}
                      onClick={() => setOutputFormat(f.value as OutputFormat)}
                      className={cn(
                        'p-2.5 rounded-xl border text-[12px] font-semibold transition-all',
                        outputFormat === f.value
                          ? 'border-primary/40 bg-primary/8 text-primary'
                          : 'border-border hover:bg-muted text-muted-foreground',
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-destructive/8 border border-destructive/20 text-[12px] text-destructive">
              <span className="font-bold block mb-1">Gagal:</span> {error}
            </div>
          )}
        </div>

        {/* Footer action */}
        <div className="p-5 border-t border-border bg-card/40 shrink-0">
          {(state === 'loading' || state === 'polling') && !report ? (
            <div className="space-y-2.5">
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
                <span>{state === 'polling' ? 'Memproses laporan...' : 'Mengirim request...'}</span>
                <span className="tabular-nums">{Math.round(progress)}%</span>
              </div>
            </div>
          ) : (state === 'done' || report) ? (
            <Button onClick={reset} variant="outline" className="w-full rounded-xl font-semibold" disabled={isConverting}>
              <RefreshCw className="w-4 h-4 mr-2" /> Buat Laporan Baru
            </Button>
          ) : (
            <Button
              onClick={handleGenerate}
              className="w-full rounded-xl font-bold shadow-lg shadow-primary/20 h-11"
              disabled={!isFormValid}
            >
              {isFormValid ? 'Generate Laporan' : 'Lengkapi Data Wajib'}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
