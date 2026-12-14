// Single source of truth for the backend URL.
// Set VITE_API_URL at build time (see .env.example). No trailing slash.
const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const API_BASE_URL = raw.replace(/\/+$/, '')
