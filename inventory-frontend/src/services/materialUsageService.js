import api from './api'

// /material-usage returns a plain array. POST returns { message, usage }.
// PUT/DELETE only return { message, usage_id }.

export async function getMaterialUsage() {
  const res = await api.get('/material-usage')
  return res.data
}

export async function getMaterialUsageById(id) {
  const res = await api.get(`/material-usage/${id}`)
  return res.data
}

export async function createMaterialUsage(payload) {
  const res = await api.post('/material-usage', payload)
  return res.data.usage
}

export async function updateMaterialUsage(id, payload) {
  const res = await api.put(`/material-usage/${id}`, payload)
  return res.data
}

export async function deleteMaterialUsage(id) {
  const res = await api.delete(`/material-usage/${id}`)
  return res.data
}
