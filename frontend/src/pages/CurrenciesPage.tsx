import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeftRight, RefreshCw } from 'lucide-react'
import { getCurrencyRates, getCurrencyHistory, getCurrencyList } from '../services/api'
import TrendChart from '../components/Charts/TrendChart'
import PeriodSelector, { type Period } from '../components/common/PeriodSelector'
import StatCard from '../components/Cards/StatCard'
import AdBanner from '../components/Ads/AdBanner'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'

const COMMON_BASES = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY', 'HKD', 'SGD', 'NOK', 'SEK', 'DKK', 'NZD', 'MXN', 'BRL', 'INR', 'ZAR', 'PLN', 'CZK', 'HUF', 'TRY', 'KRW']

export default function CurrenciesPage() {
  const [base, setBase] = useState('USD')
  const [target, setTarget] = useState('EUR')
  const [period, setPeriod] = useState<Period>('1m')

  const { data: list } = useQuery({
    queryKey: ['currency-list'],
    queryFn: getCurrencyList,
    staleTime: Infinity,
  })

  const { data: rates, isLoading: ratesLoading, error: ratesError, refetch: refetchRates } = useQuery({
    queryKey: ['rates', base],
    queryFn: () => getCurrencyRates(base),
  })

  const { data: history, isLoading: histLoading } = useQuery({
    queryKey: ['currency-history', base, target, period],
    queryFn: () => getCurrencyHistory(base, target, period),
  })

  const allCurrencies = list ? Object.keys(list.currencies) : COMMON_BASES

  const currentRate = rates?.rates[target] ?? 0
  const histValues = history?.data.map(d => d.value) ?? []
  const minVal = histValues.length ? Math.min(...histValues) : 0
  const maxVal = histValues.length ? Math.max(...histValues) : 0
  const avgVal = histValues.length ? histValues.reduce((a, b) => a + b, 0) / histValues.length : 0
  const firstVal = histValues[0] ?? 0
  const lastVal = histValues[histValues.length - 1] ?? 0
  const changePct = firstVal > 0 ? ((lastVal - firstVal) / firstVal) * 100 : 0

  const swap = () => {
    setBase(target)
    setTarget(base)
  }

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-5"
      >
        <div className="flex flex-wrap items-end gap-4">
          {/* Base currency */}
          <div className="min-w-[140px]">
            <label className="label block mb-1.5">Base Currency</label>
            <select
              value={base}
              onChange={e => setBase(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {allCurrencies.map(c => (
                <option key={c} value={c}>{c} – {list?.currencies[c] ?? c}</option>
              ))}
            </select>
          </div>

          {/* Swap button */}
          <button onClick={swap} className="btn-ghost mb-0.5" title="Swap pair">
            <ArrowLeftRight size={16} />
          </button>

          {/* Target currency */}
          <div className="min-w-[140px]">
            <label className="label block mb-1.5">Target Currency</label>
            <select
              value={target}
              onChange={e => setTarget(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {allCurrencies.filter(c => c !== base).map(c => (
                <option key={c} value={c}>{c} – {list?.currencies[c] ?? c}</option>
              ))}
            </select>
          </div>

          {/* Period */}
          <div>
            <label className="label block mb-1.5">Period</label>
            <PeriodSelector value={period} onChange={setPeriod} />
          </div>

          <button
            onClick={() => refetchRates()}
            className="btn-ghost mb-0.5"
            title="Refresh"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </motion.div>

      {/* Current rate hero */}
      <div className="card p-6 flex items-center gap-6">
        <div>
          <p className="label mb-1">Exchange Rate</p>
          <p className="text-5xl font-bold text-white value-mono leading-none">
            {currentRate ? currentRate.toFixed(4) : '—'}
          </p>
          <p className="text-muted mt-1 text-sm">
            1 {base} = {currentRate.toFixed(4)} {target}
          </p>
        </div>
        {changePct !== 0 && (
          <div className={`ml-auto text-right ${changePct > 0 ? 'text-gain' : 'text-loss'}`}>
            <p className="text-3xl font-bold value-mono">
              {changePct > 0 ? '+' : ''}{changePct.toFixed(2)}%
            </p>
            <p className="text-xs opacity-70">over period</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Current" value={lastVal ? lastVal.toFixed(4) : '—'} />
        <StatCard label="Period Min" value={minVal ? minVal.toFixed(4) : '—'} sub="Lowest in period" />
        <StatCard label="Period Max" value={maxVal ? maxVal.toFixed(4) : '—'} sub="Highest in period" />
        <StatCard label="Period Avg" value={avgVal ? avgVal.toFixed(4) : '—'} sub="Mean value" />
      </div>

      {/* Chart */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="section-title">{base}/{target} History</h3>
          {ratesLoading && <LoadingSpinner size="sm" />}
        </div>
        {histLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : history?.data.length ? (
          <TrendChart
            data={history.data}
            color={changePct >= 0 ? '#6366f1' : '#ef4444'}
            height={320}
          />
        ) : (
          <div className="flex items-center justify-center h-40 text-muted text-sm">
            No historical data available for this pair
          </div>
        )}
      </div>

      {/* Ad banner */}
      <AdBanner slot={import.meta.env.VITE_ADSENSE_SLOT_LEADERBOARD} format="leaderboard" />

      {/* Rate Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.07]">
          <h3 className="section-title">All Rates from {base}</h3>
        </div>
        {ratesError ? (
          <div className="p-5"><ErrorMessage /></div>
        ) : ratesLoading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left px-5 py-3 label">Currency</th>
                  <th className="text-left px-5 py-3 label">Name</th>
                  <th className="text-right px-5 py-3 label">Rate</th>
                  <th className="text-right px-5 py-3 label">Inverse</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {Object.entries(rates?.rates ?? {}).map(([code, rate], i) => (
                    <motion.tr
                      key={code}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.015 }}
                      onClick={() => setTarget(code)}
                      className={`border-b border-white/[0.04] cursor-pointer transition-colors hover:bg-white/[0.03] ${target === code ? 'bg-primary/10' : ''}`}
                    >
                      <td className="px-5 py-3 font-medium text-white">{code}</td>
                      <td className="px-5 py-3 text-muted">{list?.currencies[code] ?? '—'}</td>
                      <td className="px-5 py-3 text-right value-mono text-white">{rate.toFixed(4)}</td>
                      <td className="px-5 py-3 text-right value-mono text-muted">{(1 / rate).toFixed(4)}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
