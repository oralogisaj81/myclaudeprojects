import { useEffect, useMemo, useState } from 'react'
import { getDoctors } from '../lib/api'
import DoctorCard from '../components/DoctorCard'

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([])
  const [status, setStatus] = useState('loading')
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('All')

  useEffect(() => {
    getDoctors()
      .then((data) => {
        setDoctors(data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [])

  const specialties = useMemo(() => [...new Set(doctors.map((d) => d.specialty))].sort(), [doctors])

  const filtered = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesQuery =
        doctor.name.toLowerCase().includes(query.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(query.toLowerCase())
      const matchesSpecialty = specialty === 'All' || doctor.specialty === specialty
      return matchesQuery && matchesSpecialty
    })
  }, [doctors, query, specialty])

  return (
    <div className="page">
      <div className="page-header">
        <h1>Find a Doctor</h1>
        <p className="subtitle">Search and book an appointment with a doctor near you.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by name or specialty..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="specialty-select">
          <option value="All">All specialties</option>
          {specialties.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {status === 'loading' && <div className="empty-state">Loading doctors...</div>}
      {status === 'error' && <div className="empty-state">Couldn't load doctors. Please try again.</div>}
      {status === 'ready' && filtered.length === 0 && <div className="empty-state">No doctors match your search.</div>}

      {status === 'ready' && filtered.length > 0 && (
        <div className="doctor-list">
          {filtered.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  )
}
