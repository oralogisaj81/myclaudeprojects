import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getDoctor, getAvailability, bookAppointment } from '../lib/api'
import { getWorkingDatesForDoctor, getSlotsForDate, formatDateLabel, toDateKey, parseDateKey } from '../lib/slots'
import { useSession } from '../lib/auth-client'

export default function BookingPage() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const { data: session } = useSession()

  const [doctor, setDoctor] = useState(null)
  const [status, setStatus] = useState('loading')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [takenSlots, setTakenSlots] = useState([])
  const [form, setForm] = useState({ name: session?.user.name || '', phone: '', reason: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState(null)

  useEffect(() => {
    getDoctor(doctorId)
      .then((data) => {
        setDoctor(data)
        const workingDates = getWorkingDatesForDoctor(data)
        if (workingDates[0]) setSelectedDate(toDateKey(workingDates[0]))
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [doctorId])

  const workingDates = useMemo(() => (doctor ? getWorkingDatesForDoctor(doctor) : []), [doctor])
  const slots = getSlotsForDate()

  useEffect(() => {
    if (!doctor || !selectedDate) return
    getAvailability(doctor.id, selectedDate)
      .then((data) => setTakenSlots(data.takenSlots))
      .catch(() => setTakenSlots([]))
    setSelectedTime('')
  }, [doctor, selectedDate])

  if (status === 'loading') {
    return (
      <div className="page">
        <div className="empty-state">Loading doctor...</div>
      </div>
    )
  }

  if (status === 'error' || !doctor) {
    return (
      <div className="page">
        <p>Doctor not found.</p>
        <Link to="/">Back to doctors</Link>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!selectedDate || !selectedTime) {
      setError('Please select a date and time.')
      return
    }
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Please fill in your name and phone number.')
      return
    }

    setSubmitting(true)
    try {
      const appointment = await bookAppointment({
        doctorId: doctor.id,
        date: selectedDate,
        time: selectedTime,
        patientName: form.name.trim(),
        patientPhone: form.phone.trim(),
        reason: form.reason.trim(),
      })
      setConfirmed(appointment)
    } catch (err) {
      setError(err.message)
      getAvailability(doctor.id, selectedDate)
        .then((data) => setTakenSlots(data.takenSlots))
        .catch(() => {})
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmed) {
    return (
      <div className="page">
        <div className="confirmation-card">
          <div className="confirmation-icon">✓</div>
          <h2>Appointment Confirmed</h2>
          <p>
            You're booked with <strong>{doctor.name}</strong> on{' '}
            <strong>{formatDateLabel(parseDateKey(confirmed.date))}</strong> at <strong>{confirmed.time}</strong>.
          </p>
          <div className="confirmation-actions">
            <button className="btn btn-primary" onClick={() => navigate('/appointments')}>
              View My Appointments
            </button>
            <Link to="/" className="btn btn-secondary">
              Book Another
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        &larr; Back to doctors
      </Link>

      <div className="booking-layout">
        <div className="doctor-summary">
          <div className="doctor-avatar large" style={{ backgroundColor: doctor.color }}>
            {doctor.initials}
          </div>
          <h2>{doctor.name}</h2>
          <p className="specialty">{doctor.specialty}</p>
          <p className="meta">
            ⭐ {doctor.rating} &middot; {doctor.experience} yrs experience
          </p>
          <p className="location">{doctor.location}</p>
          <p className="bio">{doctor.bio}</p>
        </div>

        <form className="booking-form" onSubmit={handleSubmit}>
          <h3>Select a Date</h3>
          <div className="date-chips">
            {workingDates.map((date) => {
              const key = toDateKey(date)
              return (
                <button
                  type="button"
                  key={key}
                  className={`date-chip ${selectedDate === key ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(key)}
                >
                  {formatDateLabel(date)}
                </button>
              )
            })}
          </div>

          <h3>Select a Time</h3>
          <div className="time-slots">
            {slots.map((time) => {
              const taken = takenSlots.includes(time)
              return (
                <button
                  type="button"
                  key={time}
                  disabled={taken}
                  className={`time-slot ${selectedTime === time ? 'selected' : ''} ${taken ? 'taken' : ''}`}
                  onClick={() => setSelectedTime(time)}
                >
                  {time}
                </button>
              )
            })}
          </div>

          <h3>Your Details</h3>
          <div className="form-fields">
            <label>
              Full Name
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Doe"
              />
            </label>
            <label>
              Phone Number
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="(555) 123-4567"
              />
            </label>
            <label>
              Reason for Visit (optional)
              <textarea
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Briefly describe your symptoms or reason for the visit"
                rows={3}
              />
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      </div>
    </div>
  )
}
