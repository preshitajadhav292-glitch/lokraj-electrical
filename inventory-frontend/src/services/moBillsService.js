import api from './api'

// /mo-bills returns a plain array. POST returns { message, bill }.
// PUT/DELETE only return { message, bill_id }.

export async function getMoBills() {
  const res = await api.get('/mo-bills')
  return res.data
}

export async function getMoBill(id) {
  const res = await api.get(`/mo-bills/${id}`)
  return res.data
}

export async function createMoBill(payload) {
  const res = await api.post('/mo-bills', payload)
  return res.data.bill
}

export async function updateMoBill(id, payload) {
  const res = await api.put(`/mo-bills/${id}`, payload)
  return res.data
}

export async function deleteMoBill(id) {
  const res = await api.delete(`/mo-bills/${id}`)
  return res.data
}
