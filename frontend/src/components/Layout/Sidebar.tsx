import { NavLink } from 'react-router-dom'
import { LayoutDashboard, DollarSign, Layers, TrendingUp } from 'lucide-react'
import { clsx } from 'clsx'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/currencies', icon: DollarSign, label: 'Currencies', end: false },
  { to: '/commodities', icon: Layers, label: 'Commodities', end: false },
  { to: '/bonds', icon: TrendingUp, label: 'Bonds & Yields', end: false },
]

interface Props {
  collapsed: boolean
}

export default function Sidebar({ collapsed }: Props) {
  return (
    <aside
      className={clsx(
        'flex flex-col bg-surface border-r border-white/[0.06] transition-all duration-300 shrink-0',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center shrink-0 animate-pulse-glow">
          <TrendingUp className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-white text-lg bg-gradient-to-r from-primary-light to-violet-400 bg-clip-text text-transparent">
            TraderPro
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary/15 text-primary-light border border-primary/20'
                  : 'text-muted hover:text-white hover:bg-white/5',
              )
            }
          >
            <Icon className="w-4.5 h-4.5 shrink-0" size={18} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* API attribution */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-white/[0.06]">
          <p className="text-[10px] text-white/20 leading-relaxed text-center">
            Powered by Frankfurter & Alpha Vantage
          </p>
        </div>
      )}
    </aside>
  )
}
