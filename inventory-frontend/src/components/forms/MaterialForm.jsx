import { useState } from 'react'

const UNITS = ['pcs', 'meter', 'kg', 'box', 'roll', 'coil', 'set', 'litre']

export default function MaterialForm({ initial, onSubmit }) {
  const [values, setValues] = useState({
    material_name: initial?.material_name || '',
    unit: initial?.unit || 'pcs',
    unit_rate: initial?.unit_rate ?? '',
  })
  const [errors, setErrors] = useState({})

  function validate() {
    const next = {}
    if (!values.material_name.trim()) next.material_name = 'Material name is required.'
    if (values.unit_rate === '' || Number(values.unit_rate) <= 0) {
      next.unit_rate = 'Enter a unit rate greater than 0.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      material_name: values.material_name.trim(),
      unit: values.unit,
      unit_rate: Number(values.unit_rate),
    })
  }

  return (
    <form id="material-form" onSubmit={handleSubmit}>
      <div className="form-grid single">
        <div className={`field ${errors.material_name ? 'has-error' : ''}`}>
          <label htmlFor="material_name">Material name</label>
          <input
            id="material_name"
            autoFocus
            value={values.material_name}
            onChange={(e) => setValues((v) => ({ ...v, material_name: e.target.value }))}
            placeholder="e.g. Copper wire 2.5 sq mm"
          />
          {errors.material_name && <span className="field-error-text">{errors.material_name}</span>}
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="unit">Unit</label>
            <select
              id="unit"
              value={values.unit}
              onChange={(e) => setValues((v) => ({ ...v, unit: e.target.value }))}
            >
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          <div className={`field ${errors.unit_rate ? 'has-error' : ''}`}>
            <label htmlFor="unit_rate">Unit rate (₹)</label>
            <input
              id="unit_rate"
              type="number"
              step="0.01"
              min="0"
              value={values.unit_rate}
              onChange={(e) => setValues((v) => ({ ...v, unit_rate: e.target.value }))}
              placeholder="0.00"
            />
            {errors.unit_rate && <span className="field-error-text">{errors.unit_rate}</span>}
          </div>
        </div>
      </div>
    </form>
  )

  // Footer buttons are rendered by the parent Modal via the `footer` prop,
  // but the submit needs to trigger this form — parent uses form="material-form".
}
