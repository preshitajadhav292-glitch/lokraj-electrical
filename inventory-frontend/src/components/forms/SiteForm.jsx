import { useState } from 'react'

const STATUSES = ['Active', 'Completed', 'On Hold', 'Closed']

function toDateInput(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

export default function SiteForm({ initial, onSubmit }) {
  const [values, setValues] = useState({
    site_name: initial?.site_name || '',
    location: initial?.location || '',
    contract_no: initial?.contract_no || '',
    start_date: toDateInput(initial?.start_date),
    end_date: toDateInput(initial?.end_date),
    status: initial?.status || 'Active',
  })
  const [errors, setErrors] = useState({})

  function set(field, val) { setValues((v) => ({ ...v, [field]: val })) }

  function validate() {
    const next = {}
    if (!values.site_name.trim()) next.site_name = 'Site name is required.'
    if (!values.location.trim()) next.location = 'Location is required.'
    if (!values.contract_no.trim()) next.contract_no = 'Contract number is required.'
    if (!values.start_date) next.start_date = 'Start date is required.'
    if (!values.end_date) next.end_date = 'End date is required.'
    if (values.start_date && values.end_date && values.end_date < values.start_date) {
      next.end_date = 'End date cannot be before the start date.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      site_name: values.site_name.trim(),
      location: values.location.trim(),
      contract_no: values.contract_no.trim(),
      start_date: values.start_date,
      end_date: values.end_date,
      status: values.status,
    })
  }

  return (
    <form id="site-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className={`field span-2 ${errors.site_name ? 'has-error' : ''}`}>
          <label htmlFor="site_name">Site name</label>
          <input id="site_name" autoFocus value={values.site_name} onChange={(e) => set('site_name', e.target.value)} placeholder="e.g. Nashik Industrial Park - Phase 2" />
          {errors.site_name && <span className="field-error-text">{errors.site_name}</span>}
        </div>

        <div className={`field ${errors.location ? 'has-error' : ''}`}>
          <label htmlFor="location">Location</label>
          <input id="location" value={values.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Nashik, MH" />
          {errors.location && <span className="field-error-text">{errors.location}</span>}
        </div>

        <div className={`field ${errors.contract_no ? 'has-error' : ''}`}>
          <label htmlFor="contract_no">Contract no.</label>
          <input id="contract_no" value={values.contract_no} onChange={(e) => set('contract_no', e.target.value)} placeholder="e.g. LE/2026/014" />
          {errors.contract_no && <span className="field-error-text">{errors.contract_no}</span>}
        </div>

        <div className={`field ${errors.start_date ? 'has-error' : ''}`}>
          <label htmlFor="start_date">Start date</label>
          <input id="start_date" type="date" value={values.start_date} onChange={(e) => set('start_date', e.target.value)} />
          {errors.start_date && <span className="field-error-text">{errors.start_date}</span>}
        </div>

        <div className={`field ${errors.end_date ? 'has-error' : ''}`}>
          <label htmlFor="end_date">End date</label>
          <input id="end_date" type="date" value={values.end_date} onChange={(e) => set('end_date', e.target.value)} />
          {errors.end_date && <span className="field-error-text">{errors.end_date}</span>}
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
