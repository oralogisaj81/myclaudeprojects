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
  return res.status === 204 ? null : res.json()
}

export function getDoctors() {
  return request('/doctors')
}

export function getDoctor(id) {
  return request(`/doctors/${id}`)
}

export function getAvailability(doctorId, date) {
  return request(`/doctors/${doctorId}/availability?date=${date}`)
}

export function getMyAppointments() {
  return request('/appointments')
}

export function bookAppointment({ doctorId, date, time, patientName, patientPhone, reason }) {
  return request('/appointments', {
    method: 'POST',
    body: JSON.stringify({ doctorId, date, time, patientName, patientPhone, reason }),
  })
}

export function cancelAppointment(id) {
  return request(`/appointments/${id}/cancel`, { method: 'PATCH' })
}
