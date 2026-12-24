import { NavLink } from 'react-router-dom'
import {
  LayoutGrid,
  Boxes,
  MapPin,
  ClipboardList,
  Receipt,
  Users,
  Zap,
  LogOut,
  ShieldCheck
} from 'lucide-react'

const navSections = [
  {
    title: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
    ]
  },
  {
    title: 'Operations & Stock',
    items: [
      { to: '/materials', label: 'Materials Catalogue', icon: Boxes },
      { to: '/sites', label: 'Project Sites', icon: MapPin },
      { to: '/material-usage', label: 'Material Consumption', icon: ClipboardList },
    ]
  },
  {
    title: 'Finance & Team',
    items: [
      { to: '/mo-bills', label: 'MO Billing', icon: Receipt },
      { to: '/users', label: 'Team & Staff', icon: Users },
    ]
  }
]

export default function Sidebar({ open, onNavigate, onLogout }) {
  let user = null
  try {
    const raw = localStorage.getItem('lokraj_user')
    user = raw ? JSON.parse(raw) : null
  } catch {}

  const userName = user?.name || 'Administrator'
  const userRole = user?.role || 'Admin'
  const userInitial = userName.charAt(0).toUpperCase()

  return (
    <>
      <div className={`sidebar-scrim ${open ? 'open' : ''}`} onClick={onNavigate} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">
            <div className="sidebar-brand-bolt">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <div className="sidebar-brand-name">Lokraj Electrical</div>
              <div className="sidebar-brand-sub">Inventory &amp; Billing</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navSections.map((section) => (
            <div key={section.title} style={{ marginBottom: 6 }}>
              <div className="sidebar-section-title">{section.title}</div>
              {section.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-profile">
            <div className="sidebar-avatar">
              {userInitial}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name" title={userName}>{userName}</div>
              <div className="sidebar-user-role" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={11} /> {userRole}
              </div>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={onLogout}
              title="Log out of Lokraj"
            >
              <LogOut size={13} />
              <span>Log out</span>
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
