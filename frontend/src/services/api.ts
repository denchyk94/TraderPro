import axios from 'axios'
import type {
  CurrencyRates,
  CurrencyHistory,
  CurrencyList,
  CommoditySummary,
  CommodityData,
  TreasurySummary,
  TreasuryData,
} from '../types'

// In dev, Vite proxies /api → localhost:8080, so we can use a relative path.
// In production, set VITE_API_URL to the deployed backend origin.
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  timeout: 15_000,
})

// ─── Currencies ───────────────────────────────────────────────────────────────

export const getCurrencyRates = (base = 'USD'): Promise<CurrencyRates> =>
  http.get(`/currencies/rates?base=${base}`).then(r => r.data)

export const getCurrencyHistory = (
  base: string,
  target: string,
  period = '1m',
): Promise<CurrencyHistory> =>
  http.get(`/currencies/history?base=${base}&target=${target}&period=${period}`).then(r => r.data)

export const getCurrencyList = (): Promise<CurrencyList> =>
  http.get('/currencies/list').then(r => r.data)

// ─── Commodities ──────────────────────────────────────────────────────────────

export const getCommodities = (): Promise<CommoditySummary[]> =>
  http.get('/commodities').then(r => r.data)

export const getCommodityHistory = (
  symbol: string,
  interval = 'monthly',
): Promise<CommodityData> =>
  http.get(`/commodities/${symbol}/history?interval=${interval}`).then(r => r.data)

// ─── Bonds ────────────────────────────────────────────────────────────────────

export const getTreasuries = (): Promise<TreasurySummary[]> =>
  http.get('/bonds/treasuries').then(r => r.data)

export const getTreasuryHistory = (
  maturity: string,
  interval = 'monthly',
): Promise<TreasuryData> =>
  http.get(`/bonds/${maturity}/history?interval=${interval}`).then(r => r.data)
