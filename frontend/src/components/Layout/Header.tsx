import { useLocation } from 'react-router-dom'
import { Menu, Activity, Clock } from 'lucide-react'
import { useState, useEffect } from 'react'

const PAGE_TITLES: Record<string, string> = {
  '/': 'Market Overview',
  '/currencies': 'Currency Exchange',
  '/commodities': 'Commodities',
  '/bonds': 'Bonds & Treasury Yields',
}

interface Props {
  onToggleSidebar: () => void
}

export default function Header({ onToggleSidebar }: Props) {
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] ?? 'TraderPro'
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="flex items-center justify-between px-6 py-3.5 bg-surface border-b border-white/[0.06] shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="text-muted hover:text-white transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-5 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <Activity size={12} className="text-gain animate-pulse" />
          Markets Live
        </span>
        <span className="flex items-center gap-1.5 font-mono">
          <Clock size={12} />
          {time.toLocaleTimeString()}
        </span>
      </div>
    </header>
  )
}
