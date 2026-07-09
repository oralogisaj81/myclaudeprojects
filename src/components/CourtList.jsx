import CourtCard from './CourtCard'

export default function CourtList({ courts, onSelect }) {
  return (
    <div className="court-list">
      {courts.map((court) => (
        <CourtCard key={court.id} court={court} onSelect={onSelect} />
      ))}
    </div>
  )
}
