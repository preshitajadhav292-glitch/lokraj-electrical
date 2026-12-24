import axios from 'axios'

// Single source of truth for the backend base URL.
// Change this if your FastAPI server ever runs somewhere other than
// http://localhost:8000 (e.g. set VITE_API_BASE_URL in a .env file).
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Normalizes FastAPI/axios errors into a readable message so every
// page can show the same friendly error text without repeating logic.
export function getErrorMessage(error) {
  if (error?.response?.data?.detail) {
    const detail = error.response.data.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail.map((d) => d.msg || JSON.stringify(d)).join(', ')
    }
  }
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.message === 'Network Error') {
    return 'Could not reach the backend at ' + API_BASE_URL + '. Is the FastAPI server running?'
  }
  return error?.message || 'Something went wrong. Please try again.'
}

export default api
