import { clsx } from 'clsx'

export type Period = '7d' | '1m' | '3m' | '6m' | '1y' | '3y'

const PERIODS: { value: Period; label: string }[] = [
  { value: '7d', label: '7D' },
  { value: '1m', label: '1M' },
  { value: '3m', label: '3M' },
  { value: '6m', label: '6M' },
  { value: '1y', label: '1Y' },
  { value: '3y', label: '3Y' },
]

interface Props {
  value: Period
  onChange: (p: Period) => void
}

export default function PeriodSelector({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 bg-card rounded-lg p-1 border border-white/[0.07]">
      {PERIODS.map(p => (
        <button
          key={p.value}
          onClick={() => onChange(p.value)}
          className={clsx(
            'px-3 py-1 rounded-md text-xs font-medium transition-all duration-150',
            value === p.value
              ? 'bg-primary text-white shadow-sm'
              : 'text-muted hover:text-white',
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
