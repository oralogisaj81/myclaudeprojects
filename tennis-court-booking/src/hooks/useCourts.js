import { useEffect, useState } from 'react'
import { fetchCourts } from '../lib/api'

export function useCourts() {
  const [courts, setCourts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchCourts()
      .then(setCourts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return { courts, loading, error }
}
