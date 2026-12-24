import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, ListPlus } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/ui/Panel'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Badge from '../components/ui/Badge'
import { InlineLoading, ErrorBanner, EmptyState } from '../components/ui/States'
import MoBillForm from '../components/forms/MoBillForm'
import { getMoBills, createMoBill, updateMoBill, deleteMoBill } from '../services/moBillsService'
import { getSites } from '../services/sitesService'
import { getUsers } from '../services/usersService'
import { getErrorMessage } from '../services/api'
import { formatCurrency, formatDate, statusTone } from '../utils/formatters'
import { useToast } from '../context/ToastContext'

export default function MoBills() {
  const toast = useToast()
  const [bills, setBills] = useState([])
  const [sites, setSites] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [b, s, u] = await Promise.all([getMoBills(), getSites(), getUsers()])
      setBills(b); setSites(s); setUsers(u)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const siteName = (id) => sites.find((s) => s.id === id)?.site_name || `Site #${id}`
  const userName = (id) => users.find((u) => u.id === id)?.name || `User #${id}`

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return bills
    return bills.filter((b) =>
      b.mo_number?.toLowerCase().includes(q) ||
      siteName(b.site_id).toLowerCase().includes(q) ||
      b.status?.toLowerCase().includes(q)
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bills, search, sites])

  const totalAmount = useMemo(
    () => bills.reduce((sum, b) => sum + Number(b.total_amount || 0), 0),
    [bills]
  )

  function openCreate() { setEditing(null); setFormOpen(true) }
  function openEdit(bill) { setEditing(bill); setFormOpen(true) }

  async function handleSubmit(payload) {
    setSaving(true)
    try {
      if (editing) {
        await updateMoBill(editing.id, payload)
        toast.success('MO Bill updated successfully.')
      } else {
        await createMoBill(payload)
        toast.success('MO Bill created successfully.')
      }
      setFormOpen(false)
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteMoBill(deleteTarget.id)
      toast.success('MO Bill deleted.')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const canCreate = sites.length > 0 && users.length > 0

  return (
    <div>
      <PageHeader
        title="MO Bills"
        description={`Measurement order bills across all sites. ${bills.length ? `Total billed: ${formatCurrency(totalAmount)}.` : ''}`}
        actions={
          <button className="btn btn-primary" onClick={openCreate} disabled={!canCreate && !loading}>
            <Plus size={16} /> Create Bill
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}
      {!loading && !canCreate && !error && (
        <ErrorBanner message="Add at least one site and one user before creating a bill." />
      )}

      <Panel searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search by MO number, site or status…">
        {loading ? (
          <InlineLoading label="Loading MO bills…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={bills.length === 0 ? 'No MO bills yet' : 'No matches found'}
            message={bills.length === 0 ? 'Create your first measurement order bill.' : 'Try a different search term.'}
            actionLabel={bills.length === 0 && canCreate ? 'Create Bill' : undefined}
            onAction={bills.length === 0 && canCreate ? openCreate : undefined}
          />
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>MO number</th>
                  <th>Site</th>
                  <th>Raised by</th>
                  <th>Bill date</th>
                  <th>Total amount</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td className="cell-mono">{b.mo_number}</td>
                    <td>{siteName(b.site_id)}</td>
                    <td className="cell-muted">{userName(b.user_id)}</td>
                    <td className="cell-muted">{formatDate(b.bill_date)}</td>
                    <td className="cell-mono">{formatCurrency(b.total_amount)}</td>
                    <td><Badge tone={statusTone(b.status)}>{b.status}</Badge></td>
                    <td>
                      <div className="cell-actions">
                        <Link className="icon-btn" to={`/mo-bills/${b.id}/items`} aria-label="Manage items" title="Manage bill items">
                          <ListPlus size={14} />
                        </Link>
                        <button className="icon-btn" onClick={() => openEdit(b)} aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteTarget(b)} aria-label="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {formOpen && (
        <Modal
          title={editing ? 'Edit MO Bill' : 'Create MO Bill'}
          onClose={() => setFormOpen(false)}
          width="640px"
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
              <button type="submit" form="bill-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Bill'}
              </button>
            </>
          }
        >
          <MoBillForm initial={editing} sites={sites} users={users} onSubmit={handleSubmit} />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete MO bill?"
          message={`Bill "${deleteTarget.mo_number}" and its reference will be permanently removed.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
