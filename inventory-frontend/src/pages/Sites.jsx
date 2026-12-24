import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/ui/Panel'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Badge from '../components/ui/Badge'
import { InlineLoading, ErrorBanner, EmptyState } from '../components/ui/States'
import SiteForm from '../components/forms/SiteForm'
import { getSites, createSite, updateSite, deleteSite } from '../services/sitesService'
import { getErrorMessage } from '../services/api'
import { formatDate, statusTone } from '../utils/formatters'
import { useToast } from '../context/ToastContext'

export default function Sites() {
  const toast = useToast()
  const [sites, setSites] = useState([])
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
      setSites(await getSites())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return sites
    return sites.filter((s) =>
      s.site_name?.toLowerCase().includes(q) ||
      s.location?.toLowerCase().includes(q) ||
      s.contract_no?.toLowerCase().includes(q)
    )
  }, [sites, search])

  function openCreate() { setEditing(null); setFormOpen(true) }
  function openEdit(site) { setEditing(site); setFormOpen(true) }

  async function handleSubmit(payload) {
    setSaving(true)
    try {
      if (editing) {
        await updateSite(editing.id, payload)
        toast.success('Site updated successfully.')
      } else {
        await createSite(payload)
        toast.success('Site added successfully.')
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
      await deleteSite(deleteTarget.id)
      toast.success('Site deleted.')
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
        title="Sites"
        description="Track every project site, its contract and its current status."
        actions={
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Site
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      <Panel searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search by site, location or contract no…">
        {loading ? (
          <InlineLoading label="Loading sites…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={sites.length === 0 ? 'No sites yet' : 'No matches found'}
            message={sites.length === 0 ? 'Add your first project site to get started.' : 'Try a different search term.'}
            actionLabel={sites.length === 0 ? 'Add Site' : undefined}
            onAction={sites.length === 0 ? openCreate : undefined}
          />
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Location</th>
                  <th>Contract no.</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>{s.site_name}</td>
                    <td className="cell-muted">{s.location}</td>
                    <td className="cell-mono">{s.contract_no}</td>
                    <td className="cell-muted">{formatDate(s.start_date)} – {formatDate(s.end_date)}</td>
                    <td><Badge tone={statusTone(s.status)}>{s.status}</Badge></td>
                    <td>
                      <div className="cell-actions">
                        <button className="icon-btn" onClick={() => openEdit(s)} aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteTarget(s)} aria-label="Delete">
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
          title={editing ? 'Edit Site' : 'Add Site'}
          onClose={() => setFormOpen(false)}
          width="600px"
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
              <button type="submit" form="site-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Site'}
              </button>
            </>
          }
        >
          <SiteForm initial={editing} onSubmit={handleSubmit} />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete site?"
          message={`"${deleteTarget.site_name}" will be permanently removed, along with its history reference in usage and bills.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
