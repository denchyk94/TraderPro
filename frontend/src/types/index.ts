// ─── Generic ──────────────────────────────────────────────────────────────────

export interface DataPoint {
  date: string
  value: number
}

// ─── Currencies ───────────────────────────────────────────────────────────────

export interface CurrencyRates {
  base: string
  date: string
  rates: Record<string, number>
}

export interface CurrencyHistory {
  base: string
  target: string
  period: string
  data: DataPoint[]
}

export interface CurrencyList {
  currencies: Record<string, string>
}

// ─── Commodities ──────────────────────────────────────────────────────────────

export type CommodityCategory = 'energy' | 'metals' | 'agricultural'

export interface CommoditySummary {
  symbol: string
  name: string
  category: CommodityCategory
  unit: string
  price: number
  change_pct: number
}

export interface CommodityData {
  symbol: string
  name: string
  category: string
  unit: string
  interval: string
  data: DataPoint[]
}

// ─── Bonds / Treasuries ───────────────────────────────────────────────────────

export interface TreasurySummary {
  maturity: string
  label: string
  yield: number
  change_bps: number
}

export interface TreasuryData {
  maturity: string
  name: string
  unit: string
  data: DataPoint[]
}
