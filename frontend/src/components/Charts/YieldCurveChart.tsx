import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  type TooltipProps,
} from 'recharts'
import type { TreasurySummary } from '../../types'

interface Props {
  data: TreasurySummary[]
  height?: number
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const value = payload[0]?.value as number
  const change = payload[0]?.payload?.change_bps as number
  return (
    <div className="bg-card border border-white/10 rounded-lg px-3 py-2 shadow-xl text-sm">
      <p className="text-muted text-xs mb-1">{label} Maturity</p>
      <p className="text-white font-mono font-medium">{value?.toFixed(2)}%</p>
      {change !== undefined && (
        <p className={`text-xs mt-0.5 ${change >= 0 ? 'text-gain' : 'text-loss'}`}>
          {change >= 0 ? '+' : ''}{change.toFixed(1)} bps
        </p>
      )}
    </div>
  )
}

export default function YieldCurveChart({ data, height = 260 }: Props) {
  if (!data?.length) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-muted text-sm">
        No data available
      </div>
    )
  }

  const sorted = [...data].sort((a, b) => {
    const order = ['3month', '2year', '5year', '7year', '10year', '30year']
    return order.indexOf(a.maturity) - order.indexOf(b.maturity)
  })

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={sorted} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: '#6b7280', fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fill: '#6b7280', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={v => `${v}%`}
          width={48}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="yield" radius={[4, 4, 0, 0]}>
          {sorted.map((entry, i) => (
            <Cell
              key={i}
              fill={entry.change_bps >= 0 ? '#6366f1' : '#818cf8'}
              fillOpacity={0.7 + i * 0.04}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
