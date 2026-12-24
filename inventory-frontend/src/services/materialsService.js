import api from './api'

// NOTE on response shapes: the /materials endpoints wrap their payload,
// e.g. GET /materials -> { materials: [...] }, POST -> { message, material }.
// This service unwraps that so pages just deal in plain objects/arrays.

export async function getMaterials() {
  const res = await api.get('/materials')
  return res.data.materials
}

export async function getMaterial(id) {
  const res = await api.get(`/materials/${id}`)
  return res.data.material
}

export async function createMaterial(payload) {
  const res = await api.post('/materials', payload)
  return res.data.material
}

export async function updateMaterial(id, payload) {
  const res = await api.put(`/materials/${id}`, payload)
  return res.data.material
}

export async function deleteMaterial(id) {
  const res = await api.delete(`/materials/${id}`)
  return res.data
}
