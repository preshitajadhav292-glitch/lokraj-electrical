export function formatCurrency(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n)
}

export function formatNumber(value) {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return new Intl.NumberFormat('en-IN').format(n)
}

export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// Turns a status string like "in progress" / "ACTIVE" into a badge tone.
export function statusTone(status) {
  const s = (status || '').toLowerCase()
  if (['active', 'paid', 'completed', 'approved'].includes(s)) return 'success'
  if (['pending', 'in progress', 'draft'].includes(s)) return 'warning'
  if (['closed', 'cancelled', 'rejected', 'overdue', 'inactive'].includes(s)) return 'danger'
  return 'neutral'
}
