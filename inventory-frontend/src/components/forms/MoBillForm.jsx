import { useState } from 'react'

const STATUSES = ['Draft', 'Pending', 'Approved', 'Paid', 'Rejected']

function toDateInput(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  return String(value).slice(0, 10)
}

export default function MoBillForm({ initial, sites, users, onSubmit }) {
  const [values, setValues] = useState({
    site_id: initial?.site_id ?? '',
    user_id: initial?.user_id ?? '',
    mo_number: initial?.mo_number || '',
    bill_date: toDateInput(initial?.bill_date),
    total_amount: initial?.total_amount ?? '',
    status: initial?.status || 'Draft',
  })
  const [errors, setErrors] = useState({})

  function set(field, val) { setValues((v) => ({ ...v, [field]: val })) }

  function validate() {
    const next = {}
    if (!values.site_id) next.site_id = 'Select a site.'
    if (!values.user_id) next.user_id = 'Select a user.'
    if (!values.mo_number.trim()) next.mo_number = 'MO number is required.'
    if (!values.bill_date) next.bill_date = 'Bill date is required.'
    if (values.total_amount === '' || Number(values.total_amount) < 0) {
      next.total_amount = 'Enter a valid total amount.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      site_id: Number(values.site_id),
      user_id: Number(values.user_id),
      mo_number: values.mo_number.trim(),
      bill_date: values.bill_date,
      total_amount: Number(values.total_amount),
      status: values.status,
    })
  }

  return (
    <form id="bill-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className={`field ${errors.mo_number ? 'has-error' : ''}`}>
          <label htmlFor="mo_number">MO number</label>
          <input id="mo_number" autoFocus value={values.mo_number} onChange={(e) => set('mo_number', e.target.value)} placeholder="e.g. MO-2026-041" />
          {errors.mo_number && <span className="field-error-text">{errors.mo_number}</span>}
        </div>

        <div className={`field ${errors.bill_date ? 'has-error' : ''}`}>
          <label htmlFor="bill_date">Bill date</label>
          <input id="bill_date" type="date" value={values.bill_date} onChange={(e) => set('bill_date', e.target.value)} />
          {errors.bill_date && <span className="field-error-text">{errors.bill_date}</span>}
        </div>

        <div className={`field ${errors.site_id ? 'has-error' : ''}`}>
          <label htmlFor="site_id">Site</label>
          <select id="site_id" value={values.site_id} onChange={(e) => set('site_id', e.target.value)}>
            <option value="">Select site…</option>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.site_name}</option>)}
          </select>
          {errors.site_id && <span className="field-error-text">{errors.site_id}</span>}
        </div>

        <div className={`field ${errors.user_id ? 'has-error' : ''}`}>
          <label htmlFor="user_id">Raised by</label>
          <select id="user_id" value={values.user_id} onChange={(e) => set('user_id', e.target.value)}>
            <option value="">Select user…</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.role}</option>)}
          </select>
          {errors.user_id && <span className="field-error-text">{errors.user_id}</span>}
        </div>

        <div className={`field ${errors.total_amount ? 'has-error' : ''}`}>
          <label htmlFor="total_amount">Total amount (₹)</label>
          <input id="total_amount" type="number" step="0.01" min="0" value={values.total_amount} onChange={(e) => set('total_amount', e.target.value)} placeholder="0.00" />
          {errors.total_amount && <span className="field-error-text">{errors.total_amount}</span>}
          <span className="field-hint">Add line items after creating the bill, then update this total to match.</span>
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={values.status} onChange={(e) => set('status', e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
    </form>
  )
}
