import { useState } from 'react'

const ROLES = ['Admin', 'Site Engineer', 'Store Keeper', 'Accountant', 'Supervisor']

export default function UserForm({ initial, onSubmit }) {
  const [values, setValues] = useState({
    name: initial?.name || '',
    role: initial?.role || ROLES[0],
    phone: initial?.phone || '',
  })

  const [errors, setErrors] = useState({})

  function validate() {
    const next = {}

    if (!values.name.trim()) {
      next.name = 'Name is required.'
    }

    if (!/^\d{10}$/.test(values.phone)) {
      next.phone = 'Enter a valid 10-digit mobile number.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!validate()) return

    onSubmit({
      name: values.name.trim(),
      role: values.role,
      phone: values.phone,
    })
  }

  return (
    <form id="user-form" onSubmit={handleSubmit}>
      <div className="form-grid single">

        <div className={`field ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="name">Full name</label>

          <input
            id="name"
            autoFocus
            value={values.name}
            onChange={(e) =>
              setValues((v) => ({ ...v, name: e.target.value }))
            }
            placeholder="e.g. Ramesh Patil"
          />

          {errors.name && (
            <span className="field-error-text">
              {errors.name}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="role">Role</label>

          <select
            id="role"
            value={values.role}
            onChange={(e) =>
              setValues((v) => ({ ...v, role: e.target.value }))
            }
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className={`field ${errors.phone ? 'has-error' : ''}`}>
          <label htmlFor="phone">Mobile Number</label>

          <input
            id="phone"
            type="tel"
            maxLength="10"
            value={values.phone}
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                phone: e.target.value.replace(/\D/g, ''),
              }))
            }
            placeholder="e.g. 9853538851"
          />

          {errors.phone && (
            <span className="field-error-text">
              {errors.phone}
            </span>
          )}
        </div>

      </div>
    </form>
  )
}
