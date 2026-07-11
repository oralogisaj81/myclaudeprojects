import { useCallback, useEffect, useState } from 'react'
import { cancelBooking as cancelBookingRequest, createBooking, fetchBookings } from '../lib/api'

export function useBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(() => {
    setLoading(true)
    return fetchBookings()
      .then((data) => {
        setBookings(data)
        setError(null)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addBooking = useCallback(async (booking) => {
    const created = await createBooking(booking)
    setBookings((prev) => [...prev, created])
    return created
  }, [])

  const cancelBooking = useCallback(async (id) => {
    await cancelBookingRequest(id)
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }, [])

  return { bookings, loading, error, addBooking, cancelBooking, refresh }
}
