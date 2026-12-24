import { useLocation } from 'react-router-dom'
import { Menu, Phone, Calendar, Database, LogOut } from 'lucide-react'

const titles = [
  { match: /^\/$/, title: 'Dashboard', meta: "Real-time overview of materials, sites & billing" },
  { match: /^\/materials/, title: 'Materials Catalogue', meta: 'Stock items, unit types and standard rates' },
  { match: /^\/sites/, title: 'Project Sites', meta: 'Active electrical contracts and site locations' },
  { match: /^\/material-usage/, title: 'Material Consumption', meta: 'Logged material usage distributed across sites' },
  { match: /^\/mo-bills\/[^/]+\/items/, title: 'MO Bill Items', meta: 'Detailed line items and rates for this measurement order' },
  { match: /^\/mo-bills/, title: 'MO Billing', meta: 'Measurement order billing, approvals and ledger' },
  { match: /^\/users/, title: 'Team & Staff', meta: 'Authorized personnel, site engineers and administrators' },
]

export default function Topbar({ onMenuClick, onLogout }) {
  const { pathname } = useLocation()
  const current = titles.find((t) => t.match.test(pathname)) || titles[0]

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <div>
          <div className="topbar-title">{current.title}</div>
          <div className="topbar-meta">{current.meta}</div>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-status-chip">
          <span className="status-pulsing-dot" />
          <span>PostgreSQL Live</span>
        </div>

        <div className="topbar-chip" title="Today's Date">
          <Calendar size={13} />
          <span>{todayStr}</span>
        </div>

        <div className="topbar-chip" title="Operations Helpline">
          <Phone size={13} />
          <span>9853538851</span>
        </div>

        {onLogout && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onLogout}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            title="Log out"
          >
            <LogOut size={13} />
            <span>Logout</span>
          </button>
        )}
      </div>
    </header>
  )
}
