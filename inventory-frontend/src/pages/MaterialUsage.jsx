import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/ui/Panel'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { InlineLoading, ErrorBanner, EmptyState } from '../components/ui/States'
import MaterialUsageForm from '../components/forms/MaterialUsageForm'
import { getMaterialUsage, createMaterialUsage, updateMaterialUsage, deleteMaterialUsage } from '../services/materialUsageService'
import { getSites } from '../services/sitesService'
import { getMaterials } from '../services/materialsService'
import { getUsers } from '../services/usersService'
import { getErrorMessage } from '../services/api'
import { formatDate, formatNumber } from '../utils/formatters'
import { useToast } from '../context/ToastContext'

export default function MaterialUsage() {
  const toast = useToast()
  const [usage, setUsage] = useState([])
  const [sites, setSites] = useState([])
  const [materials, setMaterials] = useState([])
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
      const [u, s, m, us] = await Promise.all([
        getMaterialUsage(), getSites(), getMaterials(), getUsers(),
      ])
      setUsage(u); setSites(s); setMaterials(m); setUsers(us)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const siteName = (id) => sites.find((s) => s.id === id)?.site_name || `Site #${id}`
  const materialName = (id) => materials.find((m) => m.id === id)?.material_name || `Material #${id}`
  const materialUnit = (id) => materials.find((m) => m.id === id)?.unit || ''
  const userName = (id) => users.find((u) => u.id === id)?.name || `User #${id}`

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return usage
    return usage.filter((row) =>
      siteName(row.site_id).toLowerCase().includes(q) ||
      materialName(row.material_id).toLowerCase().includes(q) ||
      userName(row.user_id).toLowerCase().includes(q) ||
      row.remarks?.toLowerCase().includes(q)
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usage, search, sites, materials, users])

  function openCreate() { setEditing(null); setFormOpen(true) }
  function openEdit(row) { setEditing(row); setFormOpen(true) }

  async function handleSubmit(payload) {
    setSaving(true)
    try {
      if (editing) {
        await updateMaterialUsage(editing.id, payload)
        toast.success('Usage entry updated successfully.')
      } else {
        await createMaterialUsage(payload)
        toast.success('Usage entry recorded successfully.')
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
      await deleteMaterialUsage(deleteTarget.id)
      toast.success('Usage entry deleted.')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const canCreate = sites.length > 0 && materials.length > 0 && users.length > 0

  return (
    <div>
      <PageHeader
        title="Material Usage"
        description="Log how much material is consumed at each site, and by whom."
        actions={
          <button className="btn btn-primary" onClick={openCreate} disabled={!canCreate && !loading}>
            <Plus size={16} /> Log Usage
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}
      {!loading && !canCreate && !error && (
        <ErrorBanner message="Add at least one site, material and user before logging usage." />
      )}

      <Panel searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search by site, material, user or remarks…">
        {loading ? (
          <InlineLoading label="Loading material usage…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={usage.length === 0 ? 'No usage logged yet' : 'No matches found'}
            message={usage.length === 0 ? 'Record your first material usage entry.' : 'Try a different search term.'}
            actionLabel={usage.length === 0 && canCreate ? 'Log Usage' : undefined}
            onAction={usage.length === 0 && canCreate ? openCreate : undefined}
          />
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Material</th>
                  <th>Quantity</th>
                  <th>Used by</th>
                  <th>Date</th>
                  <th>Remarks</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td>{siteName(row.site_id)}</td>
                    <td>{materialName(row.material_id)}</td>
                    <td className="cell-mono">{formatNumber(row.quantity_used)} {materialUnit(row.material_id)}</td>
                    <td className="cell-muted">{userName(row.user_id)}</td>
                    <td className="cell-muted">{formatDate(row.usage_date)}</td>
                    <td className="cell-muted">{row.remarks || '—'}</td>
                    <td>
                      <div className="cell-actions">
                        <button className="icon-btn" onClick={() => openEdit(row)} aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteTarget(row)} aria-label="Delete">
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
          title={editing ? 'Edit Usage Entry' : 'Log Material Usage'}
          onClose={() => setFormOpen(false)}
          width="640px"
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
              <button type="submit" form="usage-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Log Usage'}
              </button>
            </>
          }
        >
          <MaterialUsageForm initial={editing} sites={sites} materials={materials} users={users} onSubmit={handleSubmit} />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete usage entry?"
          message="This usage record will be permanently removed."
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
