import { ResponsiveContainer, LineChart, Line } from 'recharts'
import type { DataPoint } from '../../types'

interface Props {
  data: DataPoint[]
  color?: string
  height?: number
}

export default function SparklineChart({ data, color = '#6366f1', height = 44 }: Props) {
  if (!data?.length) return <div style={{ height }} />

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
