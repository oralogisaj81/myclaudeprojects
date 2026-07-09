import { formatDateLong, formatTime, toISODate } from '../lib/dates'

export default function MyBookings({ bookings, onCancel }) {
  const todayIso = toISODate(new Date())

  const sorted = [...bookings].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1
    return a.hour - b.hour
  })

  const upcoming = sorted.filter((b) => b.date >= todayIso)
  const past = sorted.filter((b) => b.date < todayIso)

  if (bookings.length === 0) {
    return (
      <div className="empty-state">
        <p>You don't have any bookings yet.</p>
        <p className="empty-state__hint">Pick a court from the Courts tab to reserve a time slot.</p>
      </div>
    )
  }

  return (
    <div className="my-bookings">
      <section>
        <h2>Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="empty-state__hint">No upcoming bookings.</p>
        ) : (
          <ul className="booking-list">
            {upcoming.map((b) => (
              <li key={b.id} className="booking-card">
                <div>
                  <strong>{b.courtName}</strong>
                  <div className="booking-card__meta">
                    {formatDateLong(b.date)} at {formatTime(b.hour)} &middot; Booked by {b.bookedBy}
                  </div>
                </div>
                <button
                  className="btn btn--secondary"
                  onClick={() => onCancel(b.id).catch((err) => alert(err.message))}
                >
                  Cancel
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2>Past</h2>
          <ul className="booking-list">
            {past.map((b) => (
              <li key={b.id} className="booking-card booking-card--past">
                <div>
                  <strong>{b.courtName}</strong>
                  <div className="booking-card__meta">
                    {formatDateLong(b.date)} at {formatTime(b.hour)} &middot; Booked by {b.bookedBy}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
