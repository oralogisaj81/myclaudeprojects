import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyAppointments, cancelAppointment } from '../lib/api'
import { formatDateLabel, toDateKey, parseDateKey } from '../lib/slots'

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    load()
  }, [])

  function load() {
    setStatus('loading')
    getMyAppointments()
      .then((data) => {
        setAppointments(data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }

  async function handleCancel(id) {
    await cancelAppointment(id)
    load()
  }

  const todayKey = toDateKey(new Date())
  const upcoming = appointments.filter((a) => a.status !== 'cancelled' && a.date >= todayKey)
  const past = appointments.filter((a) => a.status === 'cancelled' || a.date < todayKey)

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Appointments</h1>
        <p className="subtitle">View and manage your upcoming appointments.</p>
      </div>

      {status === 'loading' && <div className="empty-state">Loading appointments...</div>}
      {status === 'error' && <div className="empty-state">Couldn't load appointments. Please try again.</div>}

      {status === 'ready' && appointments.length === 0 && (
        <div className="empty-state">
          <p>You don't have any appointments yet.</p>
          <Link to="/" className="btn btn-primary">
            Find a Doctor
          </Link>
        </div>
      )}

      {status === 'ready' && appointments.length > 0 && (
        <>
          <section>
            <h2 className="section-title">Upcoming</h2>
            {upcoming.length === 0 ? (
              <p className="empty-hint">No upcoming appointments.</p>
            ) : (
              <div className="appointment-list">
                {upcoming.map((a) => (
                  <div key={a.id} className="appointment-card">
                    <div className="appointment-main">
                      <h3>{a.doctorName}</h3>
                      <p className="specialty">{a.specialty}</p>
                      <p className="meta">
                        {formatDateLabel(parseDateKey(a.date))} at {a.time}
                      </p>
                      {a.reason && <p className="reason">Reason: {a.reason}</p>}
                    </div>
                    <button className="btn btn-danger" onClick={() => handleCancel(a.id)}>
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="section-title">Past &amp; Cancelled</h2>
              <div className="appointment-list">
                {past.map((a) => (
                  <div key={a.id} className="appointment-card faded">
                    <div className="appointment-main">
                      <h3>{a.doctorName}</h3>
                      <p className="specialty">{a.specialty}</p>
                      <p className="meta">
                        {formatDateLabel(parseDateKey(a.date))} at {a.time}
                      </p>
                    </div>
                    <span className={`status-badge ${a.status}`}>
                      {a.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
