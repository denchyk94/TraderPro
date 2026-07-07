import { clsx } from 'clsx'

interface Props {
  label: string
  value: string
  sub?: string
  className?: string
}

export default function StatCard({ label, value, sub, className }: Props) {
  return (
    <div className={clsx('card p-4', className)}>
      <p className="label mb-1.5">{label}</p>
      <p className="text-lg font-bold text-white value-mono leading-tight">{value}</p>
      {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
    </div>
  )
}
