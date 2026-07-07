import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  type TooltipProps,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import type { DataPoint } from '../../types'

interface Props {
  data: DataPoint[]
  color?: string
  height?: number
  showGrid?: boolean
  precision?: number
  unit?: string
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const value = payload[0]?.value as number
  return (
    <div className="bg-card border border-white/10 rounded-lg px-3 py-2 shadow-xl text-sm">
      <p className="text-muted text-xs mb-1">{label}</p>
      <p className="text-white font-mono font-medium">{typeof value === 'number' ? value.toFixed(4) : value}</p>
    </div>
  )
}

export default function TrendChart({
  data,
  color = '#6366f1',
  height = 280,
  showGrid = true,
  precision = 4,
}: Props) {
  if (!data?.length) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center text-muted text-sm"
      >
        No data available
      </div>
    )
  }

  const formatted = data.map(d => ({
    ...d,
    displayDate: (() => {
      try {
        return format(parseISO(d.date), 'MMM d')
      } catch {
        return d.date
      }
    })(),
  }))

  const values = data.map(d => d.value)
  const min = Math.min(...values) * 0.995
  const max = Math.max(...values) * 1.005

  const gradId = `grad-${color.replace(/[^a-z0-9]/gi, '')}`

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={formatted} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>

        {showGrid && (
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        )}

        <XAxis
          dataKey="displayDate"
          tick={{ fill: '#6b7280', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#6b7280', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          domain={[min, max]}
          tickFormatter={v => (typeof v === 'number' ? v.toFixed(precision) : v)}
          width={64}
        />

        <Tooltip content={<CustomTooltip />} cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '4 2' }} />

        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradId})`}
          dot={false}
          activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
