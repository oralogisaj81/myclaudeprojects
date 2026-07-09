export function getTimeSlots(court, isoDate, bookings) {
  const hours = []
  for (let hour = court.openHour; hour < court.closeHour; hour++) {
    hours.push(hour)
  }

  return hours.map((hour) => {
    const bookedCount = bookings.filter(
      (b) => b.courtId === court.id && b.date === isoDate && b.hour === hour
    ).length
    return {
      hour,
      spotsLeft: court.courtsAvailable - bookedCount,
    }
  })
}
