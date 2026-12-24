import { useMemo, useState } from 'react'
import { formatCurrency } from '../../utils/formatters'

export default function MoBillItemForm({ initial, materials, onSubmit }) {
  const [values, setValues] = useState({
    material_id: initial?.material_id ?? '',
    quantity: initial?.quantity ?? '',
    rate: initial?.rate ?? '',
  })
  const [errors, setErrors] = useState({})

  function set(field, val) {
    setValues((v) => {
      const next = { ...v, [field]: val }
      // Convenience: pre-fill the rate from the material's catalogue rate,
      // but only if the user hasn't typed a rate of their own yet.
      if (field === 'material_id' && !v.rate) {
        const mat = materials.find((m) => String(m.id) === String(val))
        if (mat) next.rate = mat.unit_rate
      }
      return next
    })
  }

  const previewAmount = useMemo(() => {
    const q = Number(values.quantity)
    const r = Number(values.rate)
    if (!q || !r) return null
    return q * r
  }, [values.quantity, values.rate])

  function validate() {
    const next = {}
    if (!values.material_id) next.material_id = 'Select a material.'
    if (values.quantity === '' || Number(values.quantity) <= 0) next.quantity = 'Enter a quantity greater than 0.'
    if (values.rate === '' || Number(values.rate) <= 0) next.rate = 'Enter a rate greater than 0.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      material_id: Number(values.material_id),
      quantity: Number(values.quantity),
      rate: Number(values.rate),
    })
  }

  return (
    <form id="bill-item-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className={`field span-2 ${errors.material_id ? 'has-error' : ''}`}>
          <label htmlFor="material_id">Material</label>
          <select id="material_id" value={values.material_id} onChange={(e) => set('material_id', e.target.value)}>
            <option value="">Select material…</option>
            {materials.map((m) => <option key={m.id} value={m.id}>{m.material_name} ({m.unit})</option>)}
          </select>
          {errors.material_id && <span className="field-error-text">{errors.material_id}</span>}
        </div>

        <div className={`field ${errors.quantity ? 'has-error' : ''}`}>
          <label htmlFor="quantity">Quantity</label>
          <input id="quantity" type="number" step="0.01" min="0" value={values.quantity} onChange={(e) => set('quantity', e.target.value)} placeholder="0.00" />
          {errors.quantity && <span className="field-error-text">{errors.quantity}</span>}
        </div>

        <div className={`field ${errors.rate ? 'has-error' : ''}`}>
          <label htmlFor="rate">Rate (₹)</label>
          <input id="rate" type="number" step="0.01" min="0" value={values.rate} onChange={(e) => set('rate', e.target.value)} placeholder="0.00" />
          {errors.rate && <span className="field-error-text">{errors.rate}</span>}
        </div>

        <div className="field span-2">
          <label>Estimated amount</label>
          <div className="cell-mono" style={{ fontSize: 15, padding: '9px 0' }}>
            {previewAmount !== null ? formatCurrency(previewAmount) : '—'}
          </div>
          <span className="field-hint">The final amount shown in the table is the value returned by the backend, not this preview.</span>
        </div>
      </div>
    </form>
  )
}
