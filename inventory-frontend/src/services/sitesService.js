import api from './api'

// NOTE: /sites returns a plain array/object (no wrapper), unlike /materials.
// PUT and DELETE only return { message, site_id } — not the full row — so
// pages should refetch the list after a mutation rather than trying to
// merge a partial response.

export async function getSites() {
  const res = await api.get('/sites')
  return res.data
}

export async function getSite(id) {
  const res = await api.get(`/sites/${id}`)
  return res.data
}

export async function createSite(payload) {
  const res = await api.post('/sites', payload)
  return res.data.site
}

export async function updateSite(id, payload) {
  const res = await api.put(`/sites/${id}`, payload)
  return res.data
}

export async function deleteSite(id) {
  const res = await api.delete(`/sites/${id}`)
  return res.data
}
