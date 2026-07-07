import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { clsx } from 'clsx'
import { motion } from 'framer-motion'
import SparklineChart from '../Charts/SparklineChart'
import type { DataPoint } from '../../types'

interface Props {
  title: string
  value: string
  subtitle?: string
  change?: number
  changeSuffix?: string
  sparklineData?: DataPoint[]
  onClick?: () => void
  accentColor?: string
  delay?: number
}

export default function MarketCard({
  title,
  value,
  subtitle,
  change,
  changeSuffix = '%',
  sparklineData,
  onClick,
  accentColor,
  delay = 0,
}: Props) {
  const isPos = (change ?? 0) > 0
  const isNeg = (change ?? 0) < 0
  const changeColor = isPos ? 'text-gain' : isNeg ? 'text-loss' : 'text-muted'
  const chartColor = accentColor ?? (isPos ? '#10b981' : isNeg ? '#ef4444' : '#6366f1')

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      onClick={onClick}
      className={clsx('card p-4', onClick && 'card-hover')}
    >
      <div className="flex items-start justify-between mb-2.5">
        <div className="min-w-0">
          <p className="label truncate">{title}</p>
          {subtitle && <p className="text-[11px] text-white/25 mt-0.5 truncate">{subtitle}</p>}
        </div>
        {change !== undefined && (
          <div className={clsx('flex items-center gap-0.5 text-xs font-medium shrink-0 ml-2', changeColor)}>
            {isPos ? <TrendingUp size={12} /> : isNeg ? <TrendingDown size={12} /> : <Minus size={12} />}
            <span>
              {isPos && '+'}
              {Math.abs(change).toFixed(2)}
              {changeSuffix}
            </span>
          </div>
        )}
      </div>

      <p className="text-xl font-bold text-white value-mono leading-tight mb-2">{value}</p>

      {sparklineData && sparklineData.length > 1 && (
        <SparklineChart data={sparklineData} color={chartColor} />
      )}
    </motion.div>
  )
}
