// ============================================================
// GLOBAL TYPES — shared across the entire dashboard
// ============================================================

export interface ApiSuccess<T = unknown> {
  success: true
  data: T
  meta?: Record<string, unknown>
}

export interface ApiError {
  success: false
  error: string
  details?: unknown
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// ── Pagination ──────────────────────────────────────────────
export interface PaginationMeta {
  total: number
  limit: number
  offset: number
  timestamp: string
}

// ── Estate ──────────────────────────────────────────────────
export interface Estate {
  id: string
  code: string
  name: string
  totalAreaHa: string | number
  regionId: string
  region: { name: string }
  _count?: { afdelings: number; employees: number; assets: number }
}

export interface EstateRanking extends Estate {
  rank: number
  totalWeightTon: number
  yieldTonHa: string
  totalBlocks: number
}

export interface HarvestSummary {
  estate: Pick<Estate, 'id' | 'name' | 'totalAreaHa'>
  period: { start: string; end: string }
  summary: {
    totalWeightKg: number
    totalWeightTon: number
    totalBunches: number
    yieldTonHa: string
    restanTon: number
    harvestCount: number
  }
  dailyTrend: { date: string; _sum: { tbsWeightKg: number; bunchesTotal: number } }[]
  outliers: Outlier[]
  blocks: number
}

export interface Outlier {
  id: string
  blockId: string
  block: { code: string; name?: string }
  metric: string
  severity: string
  description?: string
  detectedAt: string
}

// ── Mill ────────────────────────────────────────────────────
export interface Mill {
  id: string
  code: string
  name: string
  capacityTonHour: string | number
  regionId: string
  region: { name: string }
  _count?: { machines: number; productions: number }
}

export interface MillProductionSummary {
  mill: Pick<Mill, 'id' | 'name' | 'code' | 'capacityTonHour'>
  production: {
    tbsProcessedTon: number
    cpoProducedTon: number
    kernelProducedTon: number
    avgOerPercent: number
    avgFfaPercent: number
    avgKerPercent: number
    avgLossesPercent: number
    operatingDays: number
  }
  downtime: { totalHours: number; incidents: number }
}

export interface Machine {
  id: string
  name: string
  status: string
  downtimes: { id: string; reason: string; startTime: string }[]
  _count: { downtimes: number }
}

export interface WeighbridgeTicket {
  id: string
  ticketNo: string
  date: string
  entryTime: string
  exitTime: string
  grossWeightKg: number
  tareWeightKg: number
  netWeightKg: number
  sourceType: 'INTERNAL' | 'PLASMA' | 'EXTERNAL'
  mill: { name: string; code: string }
  grading?: { unripePercent: number; dirtPercent: number; waterPercent: number }
}

// ── Dashboard / KPI ──────────────────────────────────────────
export interface ExecutiveKPI {
  id: string
  date: string
  totalCpoTon: number
  avgOer: number
  totalRevenue: number
  ebitda: number
  company: { name: string; code: string }
}

export interface DashboardOverview {
  period: { start: string; end: string }
  kpi: ExecutiveKPI | null
  trend: { cpo: string; oer: string; revenue: string; ebitda: string } | null
  harvest: { totalWeightKg: number; totalWeightTon: number; totalBunches: number; harvestCount: number }
  millProduction: { tbsProcessedTon: number; cpoProducedTon: number; kernelProducedTon: number; avgOerPercent: number; avgFfaPercent: number }
  alerts: { activeCount: number }
  outliers: { count: number }
  transport: { totalCost: number; totalCargoTon: number; totalFuelLiter: number; tripCount: number; avgDurationMinutes: number }
}

// ── Logistics ─────────────────────────────────────────────
export interface TransportTrip {
  id: string
  date: string
  distanceKm?: number
  fuelConsumedLiter?: number
  transportCost: number
  dispatchTime?: string
  arrivalTime?: string
  durationMinutes?: number
  cargoWeightTon?: number
  status?: string
  issueNote?: string
  vehicle: { plateNo: string; type: string }
  estate?: { name: string; code: string }
  mill?: { name: string; code: string }
  bottlenecks: { id: string; location: string; delayReason: string; delayMinutes: number }[]
}

// ── Finance ───────────────────────────────────────────────
export interface BudgetVarianceItem {
  estate: { id: string; name: string; code: string }
  totalPlanned: number
  totalAmount: number
  variance: number
  variancePercent: number
  status: 'OVER_BUDGET' | 'ON_BUDGET'
}

export interface CostAllocation {
  costType: string
  totalAmountIdr: number
  sharePercent: number
  _count: number
}

// ── Alerts ─────────────────────────────────────────────────
export interface AlertRule {
  id: string
  userId: string
  ruleType: string
  entityType: string
  entityId: string
  metric: string
  condition: string
  threshold: number
  isActive: boolean
  createdAt: string
  lastChecked?: string
}

export interface Alert {
  id: string
  ruleId: string
  rule: AlertRule
  severity: 'INFO' | 'WARNING' | 'CRITICAL'
  message: string
  metadata: Record<string, unknown>
  status: 'PENDING' | 'SENT' | 'READ' | 'DISMISSED'
  sentAt: string
  readAt?: string
}

export interface AlertStats {
  rules: { total: number; active: number; inactive: number }
  alerts: { total: number; pending: number; critical: number; warning: number; info: number }
}

// ── Workforce ─────────────────────────────────────────────
export interface Asset {
  id: string
  name: string
  category?: string
  status?: string
  utilizationRate?: number
  estate: { name: string; code: string }
  _count: { activities: number }
}

// ── ESG ───────────────────────────────────────────────────
export interface EsgMetric {
  id: string
  date: string
  metric: string
  value: number
  unit: string
  riskLevel?: string
  mill?: { name: string }
}
