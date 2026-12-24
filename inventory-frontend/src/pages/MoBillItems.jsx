import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Panel from '../components/ui/Panel'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Badge from '../components/ui/Badge'
import { InlineLoading, ErrorBanner, EmptyState } from '../components/ui/States'
import MoBillItemForm from '../components/forms/MoBillItemForm'
import { getMoBillItems, createMoBillItem, updateMoBillItem, deleteMoBillItem } from '../services/moBillItemsService'
import { getMoBill } from '../services/moBillsService'
import { getMaterials } from '../services/materialsService'
import { getErrorMessage } from '../services/api'
import { formatCurrency, statusTone } from '../utils/formatters'
import { useToast } from '../context/ToastContext'

export default function MoBillItems() {
  const { billId } = useParams()
  const toast = useToast()

  const [bill, setBill] = useState(null)
  const [items, setItems] = useState([])
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [billData, allItems, mats] = await Promise.all([
        getMoBill(billId), getMoBillItems(), getMaterials(),
      ])
      setBill(billData?.message ? null : billData)
      setItems(allItems.filter((i) => String(i.mo_bill_id) === String(billId)))
      setMaterials(mats)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [billId]) // eslint-disable-line react-hooks/exhaustive-deps

  const materialName = (id) => materials.find((m) => m.id === id)?.material_name || `Material #${id}`
  const materialUnit = (id) => materials.find((m) => m.id === id)?.unit || ''

  const itemsTotal = useMemo(
    () => items.reduce((sum, i) => sum + Number(i.amount ?? i.quantity * i.rate ?? 0), 0),
    [items]
  )

  function openCreate() { setEditing(null); setFormOpen(true) }
  function openEdit(item) { setEditing(item); setFormOpen(true) }

  async function handleSubmit(payload) {
    setSaving(true)
    try {
      if (editing) {
        await updateMoBillItem(editing.id, { mo_bill_id: Number(billId), ...payload })
        toast.success('Bill item updated successfully.')
      } else {
        await createMoBillItem({ mo_bill_id: Number(billId), ...payload })
        toast.success('Item added to bill.')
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
      await deleteMoBillItem(deleteTarget.id)
      toast.success('Item removed from bill.')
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
      <Link to="/mo-bills" className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
        <ArrowLeft size={14} /> Back to MO Bills
      </Link>

      <PageHeader
        title={bill ? `Items for ${bill.mo_number}` : 'Bill Items'}
        description={bill
          ? `Bill total on file: ${formatCurrency(bill.total_amount)}. Line items sum to ${formatCurrency(itemsTotal)}.`
          : 'Add and manage the material line items for this MO bill.'}
        actions={
          bill && (
            <button className="btn btn-primary" onClick={openCreate} disabled={materials.length === 0}>
              <Plus size={16} /> Add Item
            </button>
          )
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      {loading ? (
        <InlineLoading label="Loading bill items…" />
      ) : !bill ? (
        <div className="panel">
          <EmptyState title="Bill not found" message="This MO bill may have been deleted. Go back and pick another bill." />
        </div>
      ) : (
        <div className="panel">
          {bill.status && (
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-200)' }}>
              <Badge tone={statusTone(bill.status)}>{bill.status}</Badge>
            </div>
          )}
          {items.length === 0 ? (
            <EmptyState
              title="No items on this bill yet"
              message="Add the first material line item."
              actionLabel={materials.length ? 'Add Item' : undefined}
              onAction={materials.length ? openCreate : undefined}
            />
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Quantity</th>
                    <th>Rate</th>
                    <th>Amount</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>{materialName(item.material_id)}</td>
                      <td className="cell-mono">{item.quantity} {materialUnit(item.material_id)}</td>
                      <td className="cell-mono">{formatCurrency(item.rate)}</td>
                      <td className="cell-mono">{formatCurrency(item.amount ?? item.quantity * item.rate)}</td>
                      <td>
                        <div className="cell-actions">
                          <button className="icon-btn" onClick={() => openEdit(item)} aria-label="Edit">
                            <Pencil size={14} />
                          </button>
                          <button className="icon-btn danger" onClick={() => setDeleteTarget(item)} aria-label="Delete">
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
        </div>
      )}

      {formOpen && (
        <Modal
          title={editing ? 'Edit Bill Item' : 'Add Bill Item'}
          onClose={() => setFormOpen(false)}
          width="560px"
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button>
              <button type="submit" form="bill-item-form" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Item'}
              </button>
            </>
          }
        >
          <MoBillItemForm initial={editing} materials={materials} onSubmit={handleSubmit} />
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Remove item from bill?"
          message="This line item will be permanently removed from the bill."
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
