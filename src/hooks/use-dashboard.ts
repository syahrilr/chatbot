import { useQuery } from '@tanstack/react-query'
import {
  dashboardApi, estatesApi, millsApi,
  logisticsApi, financeApi, workforceApi,
} from '@/lib/dashboard-api'

// ── Query Keys (centralised to avoid typos) ──────────────────
export const QK = {
  dashOverview:  (p?: object) => ['dashboard', 'overview', p],
  dashKpiTrend:  (m: number)  => ['dashboard', 'kpi-trend', m],
  dashAnomalies:              ['dashboard', 'anomalies'],

  estates:                    ['estates'],
  estateById:    (id: string) => ['estates', id],
  estateHarvest: (id: string, p?: object) => ['estates', id, 'harvest', p],
  estateRanking: (p?: object) => ['estates', 'ranking', p],
  harvestDaily:  (d?: string) => ['harvest', 'daily', d],

  mills:                      ['mills'],
  millById:      (id: string) => ['mills', id],
  millProdSum:   (p?: object) => ['mills', 'production-summary', p],
  millProdDaily: (id: string, p?: object) => ['mills', id, 'production', p],
  millMachines:  (id: string) => ['mills', id, 'machines'],
  weighbridge:   (d?: string) => ['mills', 'weighbridge', d],
  esgMetrics:    (p?: object) => ['mills', 'esg', p],

  logTrips:      (p?: object) => ['logistics', 'trips', p],
  logSummary:    (p?: object) => ['logistics', 'summary', p],
  logBottleneck: (p?: object) => ['logistics', 'bottlenecks', p],

  budgetVariance:(p?: object) => ['finance', 'budget', p],
  commodityPrice:(p?: object) => ['finance', 'commodity', p],
  costAlloc:     (p?: object) => ['finance', 'cost-alloc', p],

  workforce:     (p?: object) => ['workforce', 'productivity', p],
  assets:        (p?: object) => ['workforce', 'assets', p],
  employees:     (p?: object) => ['workforce', 'employees', p],
} as const

// ============================================================
// DASHBOARD HOOKS
// ============================================================
export const useDashboardOverview = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.dashOverview(params),
    queryFn:  () => dashboardApi.getOverview(params),
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

export const useKpiTrend = (months = 6) =>
  useQuery({
    queryKey: QK.dashKpiTrend(months),
    queryFn:  () => dashboardApi.getKpiTrend(months),
    staleTime: 120_000,
  })

export const useAnomalies = (limit = 20) =>
  useQuery({
    queryKey: QK.dashAnomalies,
    queryFn:  () => dashboardApi.getAnomalies(limit),
    refetchInterval: 120_000,
  })

// ============================================================
// ESTATE HOOKS
// ============================================================
export const useEstates = () =>
  useQuery({ queryKey: QK.estates, queryFn: estatesApi.getAll, staleTime: 300_000 })

export const useEstateById = (id: string) =>
  useQuery({
    queryKey: QK.estateById(id),
    queryFn:  () => estatesApi.getById(id),
    enabled:  !!id,
  })

export const useEstateHarvestSummary = (
  id: string,
  params?: { startDate?: string; endDate?: string }
) =>
  useQuery({
    queryKey: QK.estateHarvest(id, params),
    queryFn:  () => estatesApi.getHarvestSummary(id, params),
    enabled:  !!id,
    staleTime: 60_000,
  })

export const useEstateRanking = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.estateRanking(params),
    queryFn:  () => estatesApi.getRanking(params),
    staleTime: 60_000,
  })

export const useHarvestDaily = (date?: string) =>
  useQuery({
    queryKey: QK.harvestDaily(date),
    queryFn:  () => estatesApi.getDailyHarvest(date),
    refetchInterval: 120_000,
  })

// ============================================================
// MILL HOOKS
// ============================================================
export const useMills = () =>
  useQuery({ queryKey: QK.mills, queryFn: millsApi.getAll, staleTime: 300_000 })

export const useMillProductionSummary = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.millProdSum(params),
    queryFn:  () => millsApi.getProductionSummary(params),
    staleTime: 60_000,
  })

export const useMillDailyProduction = (
  id: string,
  params?: { startDate?: string; endDate?: string }
) =>
  useQuery({
    queryKey: QK.millProdDaily(id, params),
    queryFn:  () => millsApi.getDailyProduction(id, params),
    enabled:  !!id,
  })

export const useMillMachines = (id: string) =>
  useQuery({
    queryKey: QK.millMachines(id),
    queryFn:  () => millsApi.getMachines(id),
    enabled:  !!id,
    refetchInterval: 30_000, // mesin berubah cepat
  })

export const useWeighbridgeToday = (date?: string) =>
  useQuery({
    queryKey: QK.weighbridge(date),
    queryFn:  () => millsApi.getWeighbridgeToday(date),
    refetchInterval: 60_000,
  })

export const useEsgMetrics = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.esgMetrics(params),
    queryFn:  () => millsApi.getEsgMetrics(params),
  })

// ============================================================
// LOGISTICS HOOKS
// ============================================================
export const useLogisticsTrips = (
  params?: { startDate?: string; endDate?: string; status?: string; page?: number; limit?: number }
) =>
  useQuery({
    queryKey: QK.logTrips(params),
    queryFn:  () => logisticsApi.getTrips(params),
    staleTime: 30_000,
  })

export const useLogisticsSummary = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.logSummary(params),
    queryFn:  () => logisticsApi.getSummary(params),
    staleTime: 30_000,
  })

export const useBottlenecks = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.logBottleneck(params),
    queryFn:  () => logisticsApi.getBottlenecks(params),
  })

// ============================================================
// FINANCE HOOKS
// ============================================================
export const useBudgetVariance = (params?: { year?: number; month?: number }) =>
  useQuery({
    queryKey: QK.budgetVariance(params),
    queryFn:  () => financeApi.getBudgetVariance(params),
    staleTime: 300_000,
  })

export const useCommodityPrices = (params?: { limit?: number; commodity?: string }) =>
  useQuery({
    queryKey: QK.commodityPrice(params),
    queryFn:  () => financeApi.getCommodityPrices(params),
    staleTime: 300_000,
  })

export const useCostAllocation = (params?: { startDate?: string; endDate?: string }) =>
  useQuery({
    queryKey: QK.costAlloc(params),
    queryFn:  () => financeApi.getCostAllocation(params),
  })

// ============================================================
// WORKFORCE HOOKS
// ============================================================
export const useWorkforceProductivity = (
  params?: { startDate?: string; endDate?: string; estateId?: string }
) =>
  useQuery({
    queryKey: QK.workforce(params),
    queryFn:  () => workforceApi.getProductivity(params),
    staleTime: 120_000,
  })

export const useAssets = (params?: { estateId?: string }) =>
  useQuery({
    queryKey: QK.assets(params),
    queryFn:  () => workforceApi.getAssets(params),
    staleTime: 120_000,
  })

export const useEmployees = (params?: { estateId?: string; role?: string }) =>
  useQuery({
    queryKey: QK.employees(params),
    queryFn:  () => workforceApi.getEmployees(params),
    staleTime: 300_000,
  })
