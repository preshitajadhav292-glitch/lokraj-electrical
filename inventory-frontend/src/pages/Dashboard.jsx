import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Boxes,
  MapPin,
  ClipboardList,
  Receipt,
  Wallet,
  ArrowUpRight,
  Plus,
  Zap,
  TrendingUp,
  CheckCircle2,
  Clock,
  Building2,
  Activity
} from 'lucide-react'
import { InlineLoading, ErrorBanner } from '../components/ui/States'
import { getMaterials } from '../services/materialsService'
import { getSites } from '../services/sitesService'
import { getMaterialUsage } from '../services/materialUsageService'
import { getMoBills } from '../services/moBillsService'
import { getErrorMessage } from '../services/api'
import { formatCurrency, formatDate, statusTone } from '../utils/formatters'
import Badge from '../components/ui/Badge'

export default function Dashboard() {
  const [materials, setMaterials] = useState([])
  const [sites, setSites] = useState([])
  const [usage, setUsage] = useState([])
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  let user = null
  try {
    const raw = localStorage.getItem('lokraj_user')
    user = raw ? JSON.parse(raw) : null
  } catch {}

  const userName = user?.name || 'Administrator'

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [m, s, u, b] = await Promise.all([
        getMaterials(), getSites(), getMaterialUsage(), getMoBills(),
      ])
      setMaterials(m); setSites(s); setUsage(u); setBills(b)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const activeSites = useMemo(
    () => sites.filter((s) => (s.status || '').toLowerCase() === 'active').length,
    [sites]
  )

  const totalBilling = useMemo(
    () => bills.reduce((sum, b) => sum + Number(b.total_amount || 0), 0),
    [bills]
  )

  const siteName = (id) => sites.find((s) => s.id === id)?.site_name || `Site #${id}`

  const recentBills = useMemo(
    () => [...bills].sort((a, b) => (b.bill_date || '').localeCompare(a.bill_date || '')).slice(0, 5),
    [bills]
  )

  const billingStatusCounts = useMemo(() => {
    const counts = { approved: 0, paid: 0, pending: 0, rejected: 0 }
    bills.forEach((b) => {
      const s = (b.status || '').toLowerCase()
      if (counts[s] !== undefined) counts[s]++
      else counts.pending++
    })
    return counts
  }, [bills])

  if (loading) return <InlineLoading label="Loading Lokraj dashboard snapshot…" />

  return (
    <div>
      {error && <ErrorBanner message={error} onRetry={load} />}

      {/* Hero Welcome Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0b1329 0%, #162244 100%)',
          borderRadius: 'var(--radius-lg)',
          padding: '28px 32px',
          color: '#ffffff',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span
              style={{
                background: 'rgba(245, 158, 11, 0.2)',
                color: '#fbbf24',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: 12,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Zap size={12} fill="currentColor" /> Executive Portal
            </span>
            <span style={{ color: '#94a3b8', fontSize: 13 }}>•</span>
            <span style={{ color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>
              Live Ledger Active
            </span>
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#ffffff', marginBottom: 8, letterSpacing: '-0.02em' }}>
            Welcome back, {userName}
          </h2>
          <p style={{ color: '#94a3b8', fontSize: 14, margin: 0, lineHeight: 1.5 }}>
            Here is your live operations snapshot across material stock, active contracting sites, and contractor measurement billing.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', zIndex: 2 }}>
          <Link
            to="/mo-bills"
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={16} /> Create MO Bill
          </Link>
          <Link
            to="/material-usage"
            className="btn btn-secondary"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <ClipboardList size={15} /> Log Usage
          </Link>
          <Link
            to="/materials"
            className="btn btn-secondary"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <Boxes size={15} /> Catalogue
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="stat-grid">
        <div className="stat-card" style={{ '--stat-accent': '#f59e0b' }}>
          <div className="stat-card-header">
            <div className="stat-label">Total Materials</div>
            <div className="stat-icon-wrap" style={{ background: '#fef3c7', color: '#d97706' }}>
              <Boxes size={18} />
            </div>
          </div>
          <div className="stat-value">{materials.length}</div>
          <div className="stat-sub">Standard stock in catalogue</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': '#10b981' }}>
          <div className="stat-card-header">
            <div className="stat-label">Active Sites</div>
            <div className="stat-icon-wrap" style={{ background: '#d1fae5', color: '#059669' }}>
              <MapPin size={18} />
            </div>
          </div>
          <div className="stat-value">{activeSites}</div>
          <div className="stat-sub">of {sites.length} total contracting sites</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': '#6366f1' }}>
          <div className="stat-card-header">
            <div className="stat-label">Consumption Entries</div>
            <div className="stat-icon-wrap" style={{ background: '#e0e7ff', color: '#4f46e5' }}>
              <ClipboardList size={18} />
            </div>
          </div>
          <div className="stat-value">{usage.length}</div>
          <div className="stat-sub">Site material usage records</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': '#8b5cf6' }}>
          <div className="stat-card-header">
            <div className="stat-label">Total MO Bills</div>
            <div className="stat-icon-wrap" style={{ background: '#ede9fe', color: '#7c3aed' }}>
              <Receipt size={18} />
            </div>
          </div>
          <div className="stat-value">{bills.length}</div>
          <div className="stat-sub">Measurement orders raised</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': '#ec4899', gridColumn: 'span 1' }}>
          <div className="stat-card-header">
            <div className="stat-label">Total Billing Value</div>
            <div className="stat-icon-wrap" style={{ background: '#fce7f3', color: '#db2777' }}>
              <Wallet size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ fontSize: 24 }}>
            {formatCurrency(totalBilling)}
          </div>
          <div className="stat-sub">Gross measurement order volume</div>
        </div>
      </div>

      {/* Middle Analytics Split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        {/* Billing Pipeline Summary */}
        <div className="panel" style={{ margin: 0 }}>
          <div className="panel-toolbar">
            <h3 style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={17} style={{ color: 'var(--amber-500)' }} />
              MO Billing Pipeline
            </h3>
            <span style={{ fontSize: 12, color: 'var(--ink-500)', fontWeight: 600 }}>
              {bills.length} Total Bills
            </span>
          </div>

          <div style={{ padding: '22px 24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
              <div style={{ background: 'var(--success-50)', border: '1px solid var(--success-100)', padding: '14px 16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--success-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Approved
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy-950)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                  {billingStatusCounts.approved}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-500)', marginTop: 2 }}>Ready for payout</div>
              </div>

              <div style={{ background: 'var(--info-50)', border: '1px solid var(--info-100)', padding: '14px 16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--info-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Paid
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy-950)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                  {billingStatusCounts.paid}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-500)', marginTop: 2 }}>Disbursed in full</div>
              </div>

              <div style={{ background: 'var(--warning-50)', border: '1px solid var(--warning-100)', padding: '14px 16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--warning-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Pending
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy-950)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                  {billingStatusCounts.pending}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-500)', marginTop: 2 }}>Awaiting verification</div>
              </div>

              <div style={{ background: 'var(--danger-50)', border: '1px solid var(--danger-100)', padding: '14px 16px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Rejected
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy-950)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                  {billingStatusCounts.rejected}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-500)', marginTop: 2 }}>Requires review</div>
              </div>
            </div>
          </div>
        </div>

        {/* Project Sites Snapshot */}
        <div className="panel" style={{ margin: 0 }}>
          <div className="panel-toolbar">
            <h3 style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building2 size={17} style={{ color: 'var(--success-500)' }} />
              Active Project Sites
            </h3>
            <Link to="/sites" className="btn btn-ghost btn-sm">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          <div style={{ padding: '12px 20px' }}>
            {sites.length === 0 ? (
              <p style={{ color: 'var(--ink-500)', fontSize: 13, margin: '16px 0', textAlign: 'center' }}>
                No sites registered yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {sites.slice(0, 3).map((site) => (
                  <div
                    key={site.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: 'var(--canvas)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--line-200)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--navy-950)' }}>
                        {site.site_name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-500)', display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                        <MapPin size={11} /> {site.location || 'Location unassigned'} • Contract: {site.contract_no || 'N/A'}
                      </div>
                    </div>
                    <Badge tone={statusTone(site.status)}>{site.status || 'Active'}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent MO Bills Table */}
      <div className="panel">
        <div className="panel-toolbar">
          <div>
            <h3 style={{ fontSize: 15.5, fontWeight: 800 }}>Recent Measurement Order (MO) Bills</h3>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--ink-500)' }}>
              Most recent contractor measurement orders submitted across all projects
            </p>
          </div>
          <Link to="/mo-bills" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span>All MO Bills</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {recentBills.length === 0 ? (
          <div className="state-block">
            <p style={{ margin: 0 }}>No MO bills raised yet.</p>
          </div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>MO number</th>
                  <th>Site Name</th>
                  <th>Bill Date</th>
                  <th>Amount (₹)</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentBills.map((b) => (
                  <tr key={b.id}>
                    <td className="cell-mono" style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                      {b.mo_number}
                    </td>
                    <td style={{ fontWeight: 600 }}>{siteName(b.site_id)}</td>
                    <td className="cell-muted">{formatDate(b.bill_date)}</td>
                    <td className="cell-mono" style={{ fontSize: 14, fontWeight: 700 }}>
                      {formatCurrency(b.total_amount)}
                    </td>
                    <td>
                      <Badge tone={statusTone(b.status)}>{b.status}</Badge>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to={`/mo-bills/${b.id}/items`}
                        className="btn btn-ghost btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        title="View bill items"
                      >
                        <span>Items</span>
                        <ArrowUpRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
