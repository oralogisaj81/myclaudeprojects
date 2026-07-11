import { Link } from 'react-router-dom'

export default function DoctorCard({ doctor }) {
  return (
    <div className="doctor-card">
      <div className="doctor-avatar" style={{ backgroundColor: doctor.color }}>
        {doctor.initials}
      </div>
      <div className="doctor-info">
        <h3>{doctor.name}</h3>
        <p className="specialty">{doctor.specialty}</p>
        <p className="meta">
          ⭐ {doctor.rating} &middot; {doctor.experience} yrs experience
        </p>
        <p className="location">{doctor.location}</p>
      </div>
      <Link to={`/book/${doctor.id}`} className="btn btn-primary">
        Book Appointment
      </Link>
    </div>
  )
}
