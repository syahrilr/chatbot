import axios from 'axios'

// ============================================================
// AXIOS INSTANCE
// ============================================================
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:300/api',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error ?? err.message ?? 'Network Error'
    console.error('[API]', err.config?.url, msg)
    return Promise.reject(new Error(msg))
  }
)

// ============================================================
// DASHBOARD
// ============================================================
export const dashboardApi = {
  getOverview: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/dashboard/overview', { params }).then((r) => r.data),

  getKpiTrend: (months = 6) =>
    api.get('/dashboard/kpi-trend', { params: { months } }).then((r) => r.data),

  getAnomalies: (limit = 20) =>
    api.get('/dashboard/anomalies', { params: { limit } }).then((r) => r.data),
}

// ============================================================
// ESTATES
// ============================================================
export const estatesApi = {
  getAll: () =>
    api.get('/estates').then((r) => r.data),

  getById: (id: string) =>
    api.get(`/estates/${id}`).then((r) => r.data),

  getHarvestSummary: (id: string, params?: { startDate?: string; endDate?: string }) =>
    api.get(`/estates/${id}/harvest-summary`, { params }).then((r) => r.data),

  getRanking: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/estates/performance/ranking', { params }).then((r) => r.data),

  getDailyHarvest: (date?: string) =>
    api.get('/estates/harvest/daily', { params: { startDate: date } }).then((r) => r.data),
}

// ============================================================
// MILLS
// ============================================================
export const millsApi = {
  getAll: () =>
    api.get('/mills').then((r) => r.data),

  getById: (id: string) =>
    api.get(`/mills/${id}`).then((r) => r.data),

  getProductionSummary: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/mills/production/summary', { params }).then((r) => r.data),

  getDailyProduction: (id: string, params?: { startDate?: string; endDate?: string }) =>
    api.get(`/mills/${id}/production/daily`, { params }).then((r) => r.data),

  getMachines: (id: string) =>
    api.get(`/mills/${id}/machines`).then((r) => r.data),

  getWeighbridgeToday: (date?: string) =>
    api.get('/mills/weighbridge/today', { params: { date } }).then((r) => r.data),

  getEsgMetrics: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/mills/esg/metrics', { params }).then((r) => r.data),
}

// ============================================================
// LOGISTICS
// ============================================================
export const logisticsApi = {
  getTrips: (params?: { startDate?: string; endDate?: string; status?: string; page?: number; limit?: number }) =>
    api.get('/logistics/trips', { params }).then((r) => r.data),

  getSummary: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/logistics/summary', { params }).then((r) => r.data),

  getBottlenecks: (params?: { startDate?: string; endDate?: string; limit?: number }) =>
    api.get('/logistics/bottlenecks', { params }).then((r) => r.data),
}

// ============================================================
// FINANCE
// ============================================================
export const financeApi = {
  getBudgetVariance: (params?: { year?: number; month?: number }) =>
    api.get('/finance/budget-variance', { params }).then((r) => r.data),

  getCommodityPrices: (params?: { limit?: number; commodity?: string }) =>
    api.get('/finance/commodity-prices', { params }).then((r) => r.data),

  getCostAllocation: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/finance/cost-allocation', { params }).then((r) => r.data),

  getFertilizerCost: (params?: { startDate?: string; endDate?: string }) =>
    api.get('/finance/fertilizer-cost', { params }).then((r) => r.data),
}

// ============================================================
// WORKFORCE
// ============================================================
export const workforceApi = {
  getProductivity: (params?: { startDate?: string; endDate?: string; estateId?: string }) =>
    api.get('/workforce/productivity', { params }).then((r) => r.data),

  getAssets: (params?: { estateId?: string }) =>
    api.get('/workforce/assets', { params }).then((r) => r.data),

  getEmployees: (params?: { estateId?: string; role?: string }) =>
    api.get('/workforce/employees', { params }).then((r) => r.data),
}

// ============================================================
// ALERTS
// ============================================================
export const alertsApi = {
  getAll: (params?: { status?: string; severity?: string; userId?: string; unreadOnly?: boolean; limit?: number; offset?: number }) =>
    api.get('/alerts', { params }).then((r) => r.data),

  getStats: () =>
    api.get('/alerts/stats').then((r) => r.data),

  getDigest: (params?: { userId?: string; period?: string; includeResolved?: boolean }) =>
    api.get('/alerts/digest', { params }).then((r) => r.data),

  getRules: () =>
    api.get('/alerts/rules/list').then((r) => r.data),

  createRule: (data: Record<string, unknown>) =>
    api.post('/alerts/rules', data).then((r) => r.data),

  toggleRule: (id: string, isActive: boolean) =>
    api.patch(`/alerts/rules/${id}/toggle`, { isActive }).then((r) => r.data),

  deleteRule: (id: string) =>
    api.delete(`/alerts/rules/${id}`).then((r) => r.data),

  trigger: (data: Record<string, unknown>) =>
    api.post('/alerts/trigger', data).then((r) => r.data),

  markRead: (id: string) =>
    api.patch(`/alerts/${id}/read`).then((r) => r.data),

  dismiss: (payload: { alertIds?: string[]; dismissAll?: boolean; userId?: string }) =>
    api.post('/alerts/dismiss', payload).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/alerts/${id}`).then((r) => r.data),
}
