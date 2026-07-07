import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { getCommodities, getCommodityHistory, getCurrencyRates } from '../services/api'
import type { CommoditySummary, CommodityCategory } from '../types'
import TrendChart from '../components/Charts/TrendChart'
import MarketCard from '../components/Cards/MarketCard'
import StatCard from '../components/Cards/StatCard'
import AdBanner from '../components/Ads/AdBanner'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import PeriodSelector, { type Period } from '../components/common/PeriodSelector'
import { clsx } from 'clsx'

type Tab = 'all' | CommodityCategory
const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'energy', label: 'Energy' },
  { id: 'metals', label: 'Metals' },
  { id: 'agricultural', label: 'Agricultural' },
]

const DISPLAY_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']

const INTERVAL_MAP: Record<Period, string> = {
  '7d': 'daily',
  '1m': 'monthly',
  '3m': 'monthly',
  '6m': 'monthly',
  '1y': 'monthly',
  '3y': 'monthly',
}

export default function CommoditiesPage() {
  const [tab, setTab] = useState<Tab>('all')
  const [displayCurrency, setDisplayCurrency] = useState('USD')
  const [selected, setSelected] = useState<CommoditySummary | null>(null)
  const [period, setPeriod] = useState<Period>('1m')

  const { data: commodities, isLoading, error } = useQuery({
    queryKey: ['commodities'],
    queryFn: getCommodities,
  })

  const { data: rates } = useQuery({
    queryKey: ['rates', 'USD'],
    queryFn: () => getCurrencyRates('USD'),
    staleTime: 60_000,
  })

  const { data: history, isLoading: histLoading } = useQuery({
    queryKey: ['commodity-history', selected?.symbol, period],
    queryFn: () => getCommodityHistory(selected!.symbol, INTERVAL_MAP[period]),
    enabled: !!selected,
  })

  const fxRate = displayCurrency === 'USD' ? 1 : (rates?.rates[displayCurrency] ?? 1)

  const filtered = (commodities ?? []).filter(
    c => tab === 'all' || c.category === tab,
  )

  const convertPrice = (usdPrice: number) => (usdPrice * fxRate).toFixed(2)

  const histValues = history?.data.map(d => d.value * fxRate) ?? []
  const convertedHistory = history?.data.map(d => ({ ...d, value: d.value * fxRate }))
  const minH = histValues.length ? Math.min(...histValues) : 0
  const maxH = histValues.length ? Math.max(...histValues) : 0
  const avgH = histValues.length ? histValues.reduce((a, b) => a + b, 0) / histValues.length : 0

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 justify-between">
        {/* Category tabs */}
        <div className="flex items-center gap-1 bg-card rounded-lg p-1 border border-white/[0.07]">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={clsx(
                'px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-150',
                tab === t.id ? 'bg-primary text-white' : 'text-muted hover:text-white',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Display currency */}
        <div className="flex items-center gap-2">
          <label className="label">Display in:</label>
          <div className="flex items-center gap-1 bg-card rounded-lg p-1 border border-white/[0.07]">
            {DISPLAY_CURRENCIES.map(c => (
              <button
                key={c}
                onClick={() => setDisplayCurrency(c)}
                className={clsx(
                  'px-3 py-1 rounded-md text-xs font-medium transition-all duration-150',
                  displayCurrency === c ? 'bg-primary text-white' : 'text-muted hover:text-white',
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ad banner */}
      <AdBanner slot={import.meta.env.VITE_ADSENSE_SLOT_LEADERBOARD} format="leaderboard" />

      {/* Commodity grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : error ? (
        <ErrorMessage message="Failed to load commodity data. Check your Alpha Vantage API key." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filtered.map((c, i) => (
            <MarketCard
              key={c.symbol}
              title={c.name}
              subtitle={`${c.unit} · ${c.category}`}
              value={`${displayCurrency === 'USD' ? '$' : displayCurrency + ' '}${convertPrice(c.price)}`}
              change={c.change_pct}
              delay={i * 0.04}
              onClick={() => setSelected(c)}
            />
          ))}
        </div>
      )}

      {/* ── Detail drawer ──────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="card overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
              <div>
                <h3 className="section-title">{selected.name}</h3>
                <p className="text-xs text-muted mt-0.5">{selected.unit}</p>
              </div>
              <div className="flex items-center gap-4">
                <PeriodSelector value={period} onChange={setPeriod} />
                <button onClick={() => setSelected(null)} className="btn-ghost">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-5 border-b border-white/[0.07]">
              <StatCard
                label="Current Price"
                value={`${displayCurrency} ${convertPrice(selected.price)}`}
              />
              <StatCard
                label="Period Min"
                value={minH ? `${displayCurrency} ${minH.toFixed(2)}` : '—'}
              />
              <StatCard
                label="Period Max"
                value={maxH ? `${displayCurrency} ${maxH.toFixed(2)}` : '—'}
              />
              <StatCard
                label="Period Avg"
                value={avgH ? `${displayCurrency} ${avgH.toFixed(2)}` : '—'}
              />
            </div>

            {/* Chart */}
            <div className="p-5">
              {histLoading ? (
                <div className="flex justify-center py-12"><LoadingSpinner /></div>
              ) : convertedHistory?.length ? (
                <TrendChart
                  data={convertedHistory}
                  color={selected.change_pct >= 0 ? '#10b981' : '#ef4444'}
                  height={300}
                  precision={2}
                />
              ) : (
                <div className="flex items-center justify-center h-32 text-muted text-sm">
                  No historical data available for this commodity
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom ad */}
      <AdBanner slot={import.meta.env.VITE_ADSENSE_SLOT_RECTANGLE} format="rectangle" className="max-w-sm mx-auto" />
    </div>
  )
}
