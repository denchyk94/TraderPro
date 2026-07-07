import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { getTreasuries, getTreasuryHistory } from '../services/api'
import YieldCurveChart from '../components/Charts/YieldCurveChart'
import TrendChart from '../components/Charts/TrendChart'
import StatCard from '../components/Cards/StatCard'
import AdBanner from '../components/Ads/AdBanner'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import PeriodSelector, { type Period } from '../components/common/PeriodSelector'
import { clsx } from 'clsx'

const MATURITIES = [
  { key: '3month', label: '3 Month', short: '3M' },
  { key: '2year', label: '2 Year', short: '2Y' },
  { key: '5year', label: '5 Year', short: '5Y' },
  { key: '7year', label: '7 Year', short: '7Y' },
  { key: '10year', label: '10 Year', short: '10Y' },
  { key: '30year', label: '30 Year', short: '30Y' },
]

const INTERVAL_MAP: Record<Period, string> = {
  '7d': 'daily',
  '1m': 'monthly',
  '3m': 'monthly',
  '6m': 'monthly',
  '1y': 'monthly',
  '3y': 'monthly',
}

export default function BondsPage() {
  const [selectedMaturity, setSelectedMaturity] = useState('10year')
  const [period, setPeriod] = useState<Period>('1y')

  const { data: treasuries, isLoading, error } = useQuery({
    queryKey: ['treasuries'],
    queryFn: getTreasuries,
  })

  const { data: history, isLoading: histLoading } = useQuery({
    queryKey: ['treasury-history', selectedMaturity, period],
    queryFn: () => getTreasuryHistory(selectedMaturity, INTERVAL_MAP[period]),
  })

  const histValues = history?.data.map(d => d.value) ?? []
  const minH = histValues.length ? Math.min(...histValues) : 0
  const maxH = histValues.length ? Math.max(...histValues) : 0
  const latestH = histValues[histValues.length - 1] ?? 0
  const firstH = histValues[0] ?? 0
  const changeH = latestH - firstH

  // 2y/10y spread (inverted yield curve indicator)
  const y2 = treasuries?.find(t => t.maturity === '2year')?.yield ?? 0
  const y10 = treasuries?.find(t => t.maturity === '10year')?.yield ?? 0
  const spread = y10 - y2

  const matInfo = MATURITIES.find(m => m.key === selectedMaturity)

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Spread indicator */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className={clsx(
          'card p-5 border-l-4',
          spread >= 0 ? 'border-l-gain' : 'border-l-loss',
        )}
      >
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="label mb-1">2Y / 10Y Spread</p>
            <p className={clsx('text-3xl font-bold value-mono', spread >= 0 ? 'text-gain' : 'text-loss')}>
              {spread >= 0 ? '+' : ''}{spread.toFixed(2)}%
            </p>
          </div>
          <p className="text-sm text-muted max-w-md">
            {spread < 0
              ? '⚠ The yield curve is inverted (short-term rates > long-term). Historically a recession indicator.'
              : '✓ Normal yield curve: long-term rates exceed short-term rates, indicating healthy growth expectations.'}
          </p>
        </div>
      </motion.div>

      {/* Yield curve chart */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Current US Treasury Yield Curve</h3>
        {isLoading ? (
          <div className="flex justify-center py-10"><LoadingSpinner /></div>
        ) : error ? (
          <ErrorMessage message="Failed to load treasury data. Check your Alpha Vantage API key." />
        ) : (
          <YieldCurveChart data={treasuries ?? []} height={280} />
        )}
      </div>

      {/* Ad */}
      <AdBanner slot={import.meta.env.VITE_ADSENSE_SLOT_LEADERBOARD} format="leaderboard" />

      {/* Maturity selector + history */}
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-white/[0.07]">
          <div>
            <h3 className="section-title">{matInfo?.label ?? selectedMaturity} Treasury Yield History</h3>
            <p className="text-xs text-muted mt-0.5">US Government Bond Yield</p>
          </div>
          <div className="flex items-center gap-3">
            <PeriodSelector value={period} onChange={setPeriod} />
          </div>
        </div>

        {/* Maturity buttons */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-white/[0.07] overflow-x-auto">
          {MATURITIES.map(m => (
            <button
              key={m.key}
              onClick={() => setSelectedMaturity(m.key)}
              className={clsx(
                'shrink-0 px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
                selectedMaturity === m.key
                  ? 'bg-primary text-white'
                  : 'bg-card text-muted border border-white/[0.07] hover:text-white',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-5 border-b border-white/[0.07]">
          <StatCard
            label="Current Yield"
            value={latestH ? `${latestH.toFixed(2)}%` : '—'}
          />
          <StatCard
            label="Period Min"
            value={minH ? `${minH.toFixed(2)}%` : '—'}
          />
          <StatCard
            label="Period Max"
            value={maxH ? `${maxH.toFixed(2)}%` : '—'}
          />
          <StatCard
            label="Period Change"
            value={changeH !== 0 ? `${changeH > 0 ? '+' : ''}${(changeH * 100).toFixed(0)} bps` : '—'}
            sub={changeH > 0 ? 'Yield rose' : changeH < 0 ? 'Yield fell' : ''}
          />
        </div>

        {/* Chart */}
        <div className="p-5">
          {histLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner /></div>
          ) : history?.data.length ? (
            <TrendChart
              data={history.data}
              color={changeH >= 0 ? '#f59e0b' : '#6366f1'}
              height={320}
              precision={2}
            />
          ) : (
            <div className="flex items-center justify-center h-32 text-muted text-sm">
              No historical data available
            </div>
          )}
        </div>
      </div>

      {/* All yields table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.07]">
          <h3 className="section-title">All Maturities Snapshot</h3>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left px-5 py-3 label">Maturity</th>
                <th className="text-right px-5 py-3 label">Yield</th>
                <th className="text-right px-5 py-3 label">Monthly Change</th>
                <th className="text-right px-5 py-3 label">vs 10Y Spread</th>
              </tr>
            </thead>
            <tbody>
              {(treasuries ?? []).map(t => {
                const spread10 = t.yield - y10
                return (
                  <tr
                    key={t.maturity}
                    onClick={() => setSelectedMaturity(t.maturity)}
                    className={clsx(
                      'border-b border-white/[0.04] cursor-pointer transition-colors hover:bg-white/[0.03]',
                      selectedMaturity === t.maturity && 'bg-primary/10',
                    )}
                  >
                    <td className="px-5 py-3 font-medium text-white">{t.label}</td>
                    <td className="px-5 py-3 text-right value-mono text-white">{t.yield.toFixed(2)}%</td>
                    <td className={clsx(
                      'px-5 py-3 text-right value-mono',
                      t.change_bps >= 0 ? 'text-gain' : 'text-loss',
                    )}>
                      {t.change_bps >= 0 ? '+' : ''}{t.change_bps.toFixed(1)} bps
                    </td>
                    <td className={clsx(
                      'px-5 py-3 text-right value-mono',
                      spread10 >= 0 ? 'text-gain' : 'text-loss',
                    )}>
                      {spread10 >= 0 ? '+' : ''}{spread10.toFixed(2)}%
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom ad */}
      <AdBanner slot={import.meta.env.VITE_ADSENSE_SLOT_RECTANGLE} format="rectangle" className="max-w-sm mx-auto" />
    </div>
  )
}
