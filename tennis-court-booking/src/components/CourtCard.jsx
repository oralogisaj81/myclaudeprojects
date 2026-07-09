export default function CourtCard({ court, onSelect }) {
  return (
    <button className="court-card" onClick={() => onSelect(court.id)}>
      <div className="court-card__header">
        <h3>{court.name}</h3>
        <span className={`badge ${court.indoor ? 'badge--indoor' : 'badge--outdoor'}`}>
          {court.indoor ? 'Indoor' : 'Outdoor'}
        </span>
      </div>
      <p className="court-card__address">{court.address}</p>
      <div className="court-card__meta">
        <span>{court.surface} court</span>
        <span>{court.courtsAvailable} courts</span>
        <span>${court.pricePerHour}/hr</span>
      </div>
    </button>
  )
}
