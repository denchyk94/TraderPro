import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { DollarSign, Layers, TrendingUp, Zap } from 'lucide-react'
import { getCurrencyRates, getCommodities, getTreasuries } from '../services/api'
import MarketCard from '../components/Cards/MarketCard'
import YieldCurveChart from '../components/Charts/YieldCurveChart'
import AdBanner from '../components/Ads/AdBanner'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ErrorMessage from '../components/common/ErrorMessage'
import { Link } from 'react-router-dom'

const MAJOR_PAIRS = ['EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY', 'HKD']

export default function Dashboard() {
  const { data: rates, isLoading: ratesLoading, error: ratesError } = useQuery({
    queryKey: ['rates', 'USD'],
    queryFn: () => getCurrencyRates('USD'),
  })

  const { data: commodities, isLoading: comLoading } = useQuery({
    queryKey: ['commodities'],
    queryFn: getCommodities,
  })

  const { data: treasuries, isLoading: bondsLoading } = useQuery({
    queryKey: ['treasuries'],
    queryFn: getTreasuries,
  })

  return (
    <div className="space-y-8 max-w-[1400px]">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-primary/10 via-violet-900/10 to-transparent p-8"
        style={{ backgroundImage: 'var(--tw-gradient-image), radial-gradient(ellipse 100% 80% at 50% -20%, rgba(99,102,241,0.2) 0%, transparent 70%)' }}
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge badge-neutral">
              <Zap size={10} className="text-warning" /> Live
            </span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Global Financial Markets
          </h2>
          <p className="text-muted max-w-md text-sm leading-relaxed">
            Real-time exchange rates, commodity prices, and treasury yields — all in one place.
          </p>
          <div className="flex gap-3 mt-5">
            <Link to="/currencies" className="btn-primary">Explore Currencies</Link>
            <Link to="/commodities" className="btn-ghost">View Commodities</Link>
          </div>
        </div>
        <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
          <TrendingUp size={200} className="text-primary-light" />
        </div>
      </motion.div>

      {/* Top leaderboard ad */}
      <AdBanner
        slot={import.meta.env.VITE_ADSENSE_SLOT_LEADERBOARD}
        format="leaderboard"
      />

      {/* ── Currencies ─────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
              <DollarSign size={14} className="text-primary-light" />
            </div>
            <h3 className="section-title">Major Currency Pairs</h3>
            <span className="badge badge-neutral">USD Base</span>
          </div>
          <Link to="/currencies" className="text-xs text-primary hover:underline">View all →</Link>
        </div>

        {ratesLoading ? (
          <div className="flex justify-center py-10"><LoadingSpinner /></div>
        ) : ratesError ? (
          <ErrorMessage message="Failed to load currency rates" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {MAJOR_PAIRS.map((code, i) => {
              const rate = rates?.rates[code]
              if (!rate) return null
              return (
                <MarketCard
                  key={code}
                  title={`USD / ${code}`}
                  value={rate.toFixed(4)}
                  delay={i * 0.04}
                />
              )
            })}
          </div>
        )}
      </section>

      {/* ── Commodities ────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center">
              <Layers size={14} className="text-amber-400" />
            </div>
            <h3 className="section-title">Commodities Snapshot</h3>
          </div>
          <Link to="/commodities" className="text-xs text-primary hover:underline">View all →</Link>
        </div>

        {comLoading ? (
          <div className="flex justify-center py-10"><LoadingSpinner /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(commodities ?? []).slice(0, 10).map((c, i) => (
              <MarketCard
                key={c.symbol}
                title={c.name}
                subtitle={c.unit}
                value={`$${c.price.toFixed(2)}`}
                change={c.change_pct}
                delay={i * 0.04}
              />
            ))}
          </div>
        )}
      </section>

      {/* Middle rectangle ad */}
      <AdBanner
        slot={import.meta.env.VITE_ADSENSE_SLOT_RECTANGLE}
        format="rectangle"
        className="max-w-sm mx-auto"
      />

      {/* ── Treasury Yields ────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <TrendingUp size={14} className="text-emerald-400" />
            </div>
            <h3 className="section-title">US Treasury Yield Curve</h3>
          </div>
          <Link to="/bonds" className="text-xs text-primary hover:underline">Full analysis →</Link>
        </div>

        <div className="card p-5">
          {bondsLoading ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
                {(treasuries ?? []).map((t) => (
                  <div key={t.maturity} className="text-center">
                    <p className="label mb-1">{t.label}</p>
                    <p className="text-lg font-bold text-white value-mono">{t.yield.toFixed(2)}%</p>
                    <p className={`text-xs mt-0.5 ${t.change_bps >= 0 ? 'text-gain' : 'text-loss'}`}>
                      {t.change_bps >= 0 ? '+' : ''}{t.change_bps.toFixed(1)} bps
                    </p>
                  </div>
                ))}
              </div>
              <YieldCurveChart data={treasuries ?? []} />
            </>
          )}
        </div>
      </section>
    </div>
  )
}
