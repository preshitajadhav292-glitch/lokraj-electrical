import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/ui/Panel'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { InlineLoading, ErrorBanner, EmptyState } from '../components/ui/States'
import MaterialForm from '../components/forms/MaterialForm'
import { getMaterials, createMaterial, updateMaterial, deleteMaterial } from '../services/materialsService'
import { getErrorMessage } from '../services/api'
import { formatCurrency } from '../utils/formatters'
import { useToast } from '../context/ToastContext'

export default function Materials() {
  const toast = useToast()
  const [materials, setMaterials] = useState([])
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
      const data = await getMaterials()
      setMaterials(data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return materials
    return materials.filter((m) =>
      m.material_name?.toLowerCase().includes(q) || m.unit?.toLowerCase().includes(q)
    )
  }, [materials, search])

  function openCreate() { setEditing(null); setFormOpen(true) }
  function openEdit(material) { setEditing(material); setFormOpen(true) }

  async function handleSubmit(payload) {
    setSaving(true)
    try {
      if (editing) {
        await updateMaterial(editing.id, payload)
        toast.success('Material updated successfully.')
      } else {
        await createMaterial(payload)
        toast.success('Material added successfully.')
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
      await deleteMaterial(deleteTarget.id)
      toast.success('Material deleted.')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Materials"
        description="Manage the stock catalogue used across sites, usage logs and MO bills."
        actions={
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Material
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      <Panel
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by material name or unit…"
      >
        {loading ? (
          <InlineLoading label="Loading materials…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={materials.length === 0 ? 'No materials yet' : 'No matches found'}
            message={materials.length === 0
              ? 'Add your first material to start tracking stock and rates.'
              : 'Try a different search term.'}
            actionLabel={materials.length === 0 ? 'Add Material' : undefined}
            onAction={materials.length === 0 ? openCreate : undefined}
          />
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Unit</th>
                  <th>Unit rate</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>{m.material_name}</td>
                    <td className="cell-muted">{m.unit}</td>
                    <td className="cell-mono">{formatCurrency(m.unit_rate)}</td>
                    <td>
                      <div className="cell-actions">
                        <button className="icon-btn" onClick={() => openEdit(m)} aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteTarget(m)} aria-label="Delete">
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
          title={editing ? 'Edit Material' : 'Add Material'}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
              <button type="submit" form="material-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Material'}
              </button>
            </>
          }
        >
          <MaterialForm initial={editing} onSubmit={handleSubmit} />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete material?"
          message={`"${deleteTarget.material_name}" will be permanently removed. This cannot be undone.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
