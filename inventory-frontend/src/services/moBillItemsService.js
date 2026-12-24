import api from './api'

// /mo-bill-items returns a plain array of ALL items (no server-side filter
// by bill), so pages filter by mo_bill_id on the client after fetching.
// POST returns { message, item }. PUT returns the row directly (no wrapper).
// DELETE returns { message, deleted_item }.
// If your "amount" column is a generated column (quantity * rate) in
// Postgres, the row returned here will already include the calculated
// amount — that's what the UI displays, it is never computed in the browser.

export async function getMoBillItems() {
  const res = await api.get('/mo-bill-items')
  return res.data
}

export async function getMoBillItem(id) {
  const res = await api.get(`/mo-bill-items/${id}`)
  return res.data
}

export async function createMoBillItem(payload) {
  const res = await api.post('/mo-bill-items', payload)
  return res.data.item
}

export async function updateMoBillItem(id, payload) {
  const res = await api.put(`/mo-bill-items/${id}`, payload)
  return res.data
}

export async function deleteMoBillItem(id) {
  const res = await api.delete(`/mo-bill-items/${id}`)
  return res.data
}
