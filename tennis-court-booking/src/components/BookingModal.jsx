import { formatDateLong, formatTime } from '../lib/dates'

export default function BookingModal({ court, isoDate, hour, submitting, error, onConfirm, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Confirm booking</h2>
        <p className="modal__summary">
          {court.name}
          <br />
          {formatDateLong(isoDate)} at {formatTime(hour)}
          <br />
          ${court.pricePerHour} for 1 hour
        </p>

        {error && <p className="modal__error">{error}</p>}

        <div className="modal__actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" disabled={submitting} onClick={onConfirm}>
            {submitting ? 'Booking…' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  )
}
