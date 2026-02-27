'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  X, FileText, Download, RefreshCw, Loader2,
  ChevronDown, CheckCircle, AlertTriangle,
  Building2, Cog, TruckIcon, DollarSign,
  Shield, LayoutDashboard, BarChart3,
  FileJson
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useReport } from '@/hooks/use-report';
import {
  type ReportType,
  type OutputFormat,
  type ReportRequest,
  REPORT_TYPE_LABELS,
  REPORT_REQUIRED_PARAMS,
} from '@/lib/report-api';


interface ReportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMessage?: (message: string) => void; // Optional handler
  initialRequest?: Partial<ReportRequest>;   // Data pre-fill dari chat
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

function SelectField({ label, value, onChange, options, placeholder, required, disabled }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            "w-full appearance-none rounded-lg border border-input bg-background px-3 py-2 text-xs focus:ring-2 focus:ring-primary/20",
            value === "" ? "text-muted-foreground" : "text-foreground"
          )}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <ChevronDown className="absolute right-3 top-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

export function ReportPanel({ isOpen, onClose, onSendMessage, initialRequest }: ReportPanelProps) {
  const {
    report, state, progress, error,
    options, loadingOptions,
    outputFormat: activeFormat,
    generate, reset, downloadPdf, downloadData
  } = useReport();

  const [reportType, setReportType] = useState<ReportType>('EXECUTIVE_MONTHLY');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 7) + '-01');
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('PDF_READY');

  const [estateId, setEstateId] = useState('');
  const [millId, setMillId] = useState('');
  const [regionId, setRegionId] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // [FIX] Auto-fill form ketika panel dibuka dengan initialRequest
  useEffect(() => {
    if (isOpen && initialRequest) {
      if (initialRequest.reportType) setReportType(initialRequest.reportType);
      if (initialRequest.estateId) setEstateId(initialRequest.estateId);
      if (initialRequest.millId) setMillId(initialRequest.millId);
      if (initialRequest.regionId) setRegionId(initialRequest.regionId);

      // Reset state report sebelumnya jika membuka request baru
      if (state === 'done' || error) reset();
    }
  }, [isOpen, initialRequest]); // Dependency array: jalankan saat isOpen atau initialRequest berubah

  const requiredParams = REPORT_REQUIRED_PARAMS[reportType];
  const isFormValid = useMemo(() => {
    if (requiredParams.includes('estateId') && !estateId) return false;
    if (requiredParams.includes('millId') && !millId) return false;
    if (requiredParams.includes('regionId') && !regionId) return false;
    return true;
  }, [reportType, estateId, millId, regionId, requiredParams]);

  const effectiveFormat = activeFormat || outputFormat;
  const isPdfReady = effectiveFormat === 'PDF_READY';

  const isConverting = state === 'polling' && report !== null;

  const handleGenerate = () => {
    generate({ reportType, startDate, endDate, outputFormat, estateId, millId, regionId });
  };

  // Optional: Kirim notifikasi ke chat saat sukses (jika diinginkan)
  useEffect(() => {
    if (state === 'done' && report && onSendMessage) {
      // onSendMessage(`Laporan "${report.title}" berhasil dibuat.`);
      // Uncomment baris di atas jika ingin otomatis kirim chat
    }
  }, [state, report]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-background border-l shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0 bg-card/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><FileText className="w-5 h-5" /></div>
            <div><h2 className="text-sm font-bold">Generate Laporan</h2><p className="text-[10px] text-muted-foreground">Agrinas Enterprise v8.2</p></div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl h-8 w-8"><X className="w-4 h-4" /></Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {(state === 'done' || isConverting) && report ? (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
                <div className="p-4 border-b bg-muted/30 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400"><CheckCircle className="w-4 h-4" /><span className="text-xs font-bold">Selesai</span></div>
                  <span className="text-[10px] font-mono bg-background border px-1.5 py-0.5 rounded">{effectiveFormat}</span>
                </div>
                <div className="p-4 space-y-3">
                  <h3 className="text-sm font-semibold leading-tight">{report.title}</h3>
                  <div className="flex gap-3 text-[10px] text-muted-foreground font-medium">
                    <span>📄 {report.sections || 0} Bagian</span>
                    <span>⚠️ {report.anomalies || 0} Anomali</span>
                  </div>
                </div>
                <div className="p-3 bg-muted/20 border-t flex gap-2">
                  <Button className="flex-1 h-8 text-xs" onClick={downloadPdf} disabled={isConverting}>
                    {isConverting ? (
                      <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Memproses PDF...</>
                    ) : (
                      <><Download className="w-3.5 h-3.5 mr-1.5" /> {isPdfReady ? 'Download PDF' : 'Simpan File'}</>
                    )}
                  </Button>
                  {isPdfReady && <Button variant="outline" className="h-8 px-3" onClick={() => setShowPreview(!showPreview)} disabled={isConverting}>{showPreview ? 'Tutup' : 'Preview'}</Button>}
                </div>
                {showPreview && report.html_content && !isConverting && <div className="border-t h-96 w-full bg-white"><iframe srcDoc={report.html_content} className="w-full h-full" title="Preview" /></div>}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-muted-foreground uppercase">Tipe Laporan</label>
                <div className="grid grid-cols-1 gap-2">
                  {(Object.keys(REPORT_TYPE_LABELS) as ReportType[]).map(type => {
                    const Icon = REPORT_ICONS[type];
                    return (
                      <button key={type} onClick={() => setReportType(type)} className={cn("flex items-center gap-3 p-3 rounded-xl border text-left transition-all hover:bg-muted/50", reportType === type && "border-primary bg-primary/5 ring-1 ring-primary/20")}>
                        <div className={cn("p-2 rounded-lg transition-colors", reportType === type ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}><Icon className="w-4 h-4" /></div>
                        <div><div className={cn("text-xs font-bold", reportType === type ? "text-primary" : "text-foreground")}>{REPORT_TYPE_LABELS[type]}</div></div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-muted-foreground">Mulai</label><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background text-xs focus:ring-2 ring-primary/20 outline-none" /></div>
                <div className="space-y-1.5"><label className="text-[10px] font-bold uppercase text-muted-foreground">Sampai</label><input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background text-xs focus:ring-2 ring-primary/20 outline-none" /></div>
              </div>

              {requiredParams.length > 0 && (
                <div className="p-4 rounded-xl bg-muted/30 border border-dashed space-y-4">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1.5"><AlertTriangle className="w-3 h-3" /> Parameter Wajib</div>
                  {requiredParams.includes('estateId') && <SelectField label="Pilih Estate" required value={estateId} onChange={setEstateId} options={options.estates} placeholder={loadingOptions ? "Memuat..." : "Pilih Estate..."} disabled={loadingOptions} />}
                  {requiredParams.includes('millId') && <SelectField label="Pilih Pabrik" required value={millId} onChange={setMillId} options={options.mills} placeholder={loadingOptions ? "Memuat..." : "Pilih Mill..."} disabled={loadingOptions} />}
                  {requiredParams.includes('regionId') && <SelectField label="Pilih Wilayah" required value={regionId} onChange={setRegionId} options={options.regions} placeholder={loadingOptions ? "Memuat..." : "Pilih Region..."} disabled={loadingOptions} />}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Format</label>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setOutputFormat('PDF_READY')} className={cn("p-2 rounded-lg border text-center text-xs transition-all", outputFormat === 'PDF_READY' ? "border-primary bg-primary/5 text-primary font-bold" : "hover:bg-muted")}>Preview (PDF)</button>
                  <button onClick={() => setOutputFormat('PDF')} className={cn("p-2 rounded-lg border text-center text-xs transition-all", outputFormat === 'PDF' ? "border-primary bg-primary/5 text-primary font-bold" : "hover:bg-muted")}>File PDF</button>
                </div>
              </div>
            </div>
          )}
          {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-xs border border-red-100"><span className="font-bold block mb-1">Gagal:</span> {error}</div>}
        </div>

        <div className="p-5 border-t bg-card">
          {(state === 'loading' || state === 'polling') && !report ? (
            <div className="space-y-2">
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary transition-all duration-500 ease-out" style={{ width: `${progress}%` }} /></div>
              <div className="flex justify-between text-[10px] text-muted-foreground font-medium"><span>{state === 'polling' ? 'Memproses Laporan...' : 'Mengirim...'}</span><span>{Math.round(progress)}%</span></div>
            </div>
          ) : (state === 'done' || report) ? (
            <Button onClick={reset} variant="outline" className="w-full" disabled={isConverting}><RefreshCw className="w-4 h-4 mr-2" /> Buat Laporan Baru</Button>
          ) : (
            <Button onClick={handleGenerate} className="w-full font-bold shadow-lg shadow-primary/20" disabled={!isFormValid}>{!isFormValid ? 'Lengkapi Data Wajib' : 'Generate Laporan'}</Button>
          )}
        </div>
      </div>
    </>
  );
}
