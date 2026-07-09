import { useState } from 'react'
import { getUpcomingDays, toISODate, formatDayLabel, formatTime } from '../lib/dates'
import { getTimeSlots } from '../lib/slots'
import BookingModal from './BookingModal'

const days = getUpcomingDays(7)

export default function CourtDetail({ court, bookings, onBook, onBack }) {
  const [selectedDate, setSelectedDate] = useState(toISODate(days[0]))
  const [modalHour, setModalHour] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState(null)

  const slots = getTimeSlots(court, selectedDate, bookings)

  async function handleConfirm() {
    setSubmitting(true)
    setBookingError(null)
    try {
      await onBook({
        courtId: court.id,
        date: selectedDate,
        hour: modalHour,
      })
      setModalHour(null)
    } catch (err) {
      setBookingError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function openSlot(hour) {
    setBookingError(null)
    setModalHour(hour)
  }

  return (
    <div className="court-detail">
      <button className="link-back" onClick={onBack}>
        &larr; Back to courts
      </button>

      <h2>{court.name}</h2>
      <p className="court-detail__meta">
        {court.address} &middot; {court.surface} &middot; {court.indoor ? 'Indoor' : 'Outdoor'} &middot; $
        {court.pricePerHour}/hr
      </p>

      <div className="day-tabs">
        {days.map((date) => {
          const iso = toISODate(date)
          return (
            <button
              key={iso}
              className={`day-tab ${iso === selectedDate ? 'day-tab--active' : ''}`}
              onClick={() => setSelectedDate(iso)}
            >
              {formatDayLabel(date)}
            </button>
          )
        })}
      </div>

      <div className="slot-grid">
        {slots.map(({ hour, spotsLeft }) => (
          <button
            key={hour}
            className={`slot ${spotsLeft <= 0 ? 'slot--full' : ''}`}
            disabled={spotsLeft <= 0}
            onClick={() => openSlot(hour)}
          >
            <span>{formatTime(hour)}</span>
            <span className="slot__spots">{spotsLeft <= 0 ? 'Full' : `${spotsLeft} left`}</span>
          </button>
        ))}
      </div>

      {modalHour !== null && (
        <BookingModal
          court={court}
          isoDate={selectedDate}
          hour={modalHour}
          submitting={submitting}
          error={bookingError}
          onConfirm={handleConfirm}
          onClose={() => setModalHour(null)}
        />
      )}
    </div>
  )
}
