import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/ui/Panel'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Badge from '../components/ui/Badge'
import { InlineLoading, ErrorBanner, EmptyState } from '../components/ui/States'
import UserForm from '../components/forms/UserForm'
import { getUsers, createUser, updateUser, deleteUser } from '../services/usersService'
import { getErrorMessage } from '../services/api'
import { useToast } from '../context/ToastContext'

export default function Users() {
  const toast = useToast()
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
      setUsers(await getUsers())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter((u) => u.name?.toLowerCase().includes(q) || u.role?.toLowerCase().includes(q))
  }, [users, search])

  function openCreate() { setEditing(null); setFormOpen(true) }
  function openEdit(user) { setEditing(user); setFormOpen(true) }

  async function handleSubmit(payload) {
    setSaving(true)
    try {
      if (editing) {
        await updateUser(editing.id, payload)
        toast.success('User updated successfully.')
      } else {
        await createUser(payload)
        toast.success('User added successfully.')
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
      await deleteUser(deleteTarget.id)
      toast.success('User deleted.')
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
        title="Users"
        description="Manage the people who log usage and raise bills in this system."
        actions={
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add User
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      <Panel searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search by name or role…">
        {loading ? (
          <InlineLoading label="Loading users…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={users.length === 0 ? 'No users yet' : 'No matches found'}
            message={users.length === 0 ? 'Add your first user to get started.' : 'Try a different search term.'}
            actionLabel={users.length === 0 ? 'Add User' : undefined}
            onAction={users.length === 0 ? openCreate : undefined}
          />
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td><Badge tone="neutral">{u.role}</Badge></td>
                    <td>
                      <div className="cell-actions">
                        <button className="icon-btn" onClick={() => openEdit(u)} aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteTarget(u)} aria-label="Delete">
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
          title={editing ? 'Edit User' : 'Add User'}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
              <button type="submit" form="user-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add User'}
              </button>
            </>
          }
        >
          <UserForm initial={editing} onSubmit={handleSubmit} />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete user?"
          message={`"${deleteTarget.name}" will be permanently removed.`}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
