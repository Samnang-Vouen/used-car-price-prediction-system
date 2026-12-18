// In dev Vite proxies /api → http://127.0.0.1:8000 (vite.config.js).
// In production the built files are served by FastAPI itself, so the
// API endpoints live on the same origin with no prefix needed.
const BASE = import.meta.env.DEV ? '/api' : ''

export async function fetchOptions() {
  const res = await fetch(`${BASE}/options`)
  if (!res.ok) throw new Error('Failed to load options')
  return res.json()
}

export async function fetchDefaults(modelName) {
  const res = await fetch(`${BASE}/defaults/${encodeURIComponent(modelName)}`)
  if (!res.ok) throw new Error('Failed to load defaults')
  return res.json()
}

export async function predictPrice(car) {
  const res = await fetch(`${BASE}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(car),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Prediction failed')
  return data
}
