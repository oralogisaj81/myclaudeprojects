const BASE = '/api'

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed with status ${res.status}`)
  }

  if (res.status === 204) return null
  return res.json()
}

export function fetchCourts() {
  return request('/courts')
}

export function fetchBookings() {
  return request('/bookings')
}

export function createBooking(booking) {
  return request('/bookings', { method: 'POST', body: JSON.stringify(booking) })
}

export function cancelBooking(id) {
  return request(`/bookings/${id}`, { method: 'DELETE' })
}
