import { useState } from 'react'

function toDateInput(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  return String(value).slice(0, 10)
}

export default function MaterialUsageForm({ initial, sites, materials, users, onSubmit }) {
  const [values, setValues] = useState({
    site_id: initial?.site_id ?? '',
    material_id: initial?.material_id ?? '',
    user_id: initial?.user_id ?? '',
    quantity_used: initial?.quantity_used ?? '',
    usage_date: toDateInput(initial?.usage_date),
    remarks: initial?.remarks || '',
  })
  const [errors, setErrors] = useState({})

  function set(field, val) { setValues((v) => ({ ...v, [field]: val })) }

  function validate() {
    const next = {}
    if (!values.site_id) next.site_id = 'Select a site.'
    if (!values.material_id) next.material_id = 'Select a material.'
    if (!values.user_id) next.user_id = 'Select a user.'
    if (values.quantity_used === '' || Number(values.quantity_used) <= 0) {
      next.quantity_used = 'Enter a quantity greater than 0.'
    }
    if (!values.usage_date) next.usage_date = 'Usage date is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      site_id: Number(values.site_id),
      material_id: Number(values.material_id),
      user_id: Number(values.user_id),
      quantity_used: Number(values.quantity_used),
      usage_date: values.usage_date,
      remarks: values.remarks.trim(),
    })
  }

  return (
    <form id="usage-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className={`field ${errors.site_id ? 'has-error' : ''}`}>
          <label htmlFor="site_id">Site</label>
          <select id="site_id" value={values.site_id} onChange={(e) => set('site_id', e.target.value)}>
            <option value="">Select site…</option>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.site_name}</option>)}
          </select>
          {errors.site_id && <span className="field-error-text">{errors.site_id}</span>}
        </div>

        <div className={`field ${errors.material_id ? 'has-error' : ''}`}>
          <label htmlFor="material_id">Material</label>
          <select id="material_id" value={values.material_id} onChange={(e) => set('material_id', e.target.value)}>
            <option value="">Select material…</option>
            {materials.map((m) => <option key={m.id} value={m.id}>{m.material_name} ({m.unit})</option>)}
          </select>
          {errors.material_id && <span className="field-error-text">{errors.material_id}</span>}
        </div>

        <div className={`field ${errors.user_id ? 'has-error' : ''}`}>
          <label htmlFor="user_id">Recorded by</label>
          <select id="user_id" value={values.user_id} onChange={(e) => set('user_id', e.target.value)}>
            <option value="">Select user…</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.role}</option>)}
          </select>
          {errors.user_id && <span className="field-error-text">{errors.user_id}</span>}
        </div>

        <div className={`field ${errors.quantity_used ? 'has-error' : ''}`}>
          <label htmlFor="quantity_used">Quantity used</label>
          <input id="quantity_used" type="number" step="0.01" min="0" value={values.quantity_used} onChange={(e) => set('quantity_used', e.target.value)} placeholder="0.00" />
          {errors.quantity_used && <span className="field-error-text">{errors.quantity_used}</span>}
        </div>

        <div className={`field ${errors.usage_date ? 'has-error' : ''}`}>
          <label htmlFor="usage_date">Usage date</label>
          <input id="usage_date" type="date" value={values.usage_date} onChange={(e) => set('usage_date', e.target.value)} />
          {errors.usage_date && <span className="field-error-text">{errors.usage_date}</span>}
        </div>

        <div className="field span-2">
          <label htmlFor="remarks">Remarks</label>
          <textarea id="remarks" rows={2} value={values.remarks} onChange={(e) => set('remarks', e.target.value)} placeholder="Optional note about this usage entry" />
        </div>
      </div>
    </form>
  )
}
