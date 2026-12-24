import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function Layout({ children, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} onLogout={onLogout} />
      <div className="app-main">
        <Topbar onMenuClick={() => setMenuOpen((v) => !v)} onLogout={onLogout} />
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}
