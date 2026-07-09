import { Router } from 'express'
import crypto from 'node:crypto'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '../auth.js'
import { pool } from '../db.js'

const router = Router()

async function requireSession(req, res) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) })
  if (!session) {
    res.status(401).json({ error: 'Sign in required' })
    return null
  }
  return session
}

router.get('/', async (req, res, next) => {
  try {
    const session = await requireSession(req, res)
    if (!session) return

    const { rows } = await pool.query(
      `SELECT b.id, b.court_id, c.name AS court_name, b.date, b.hour, b.booked_by, b.user_id
       FROM bookings b
       JOIN courts c ON c.id = b.court_id
       ORDER BY b.date, b.hour`
    )
    res.json(rows.map(toBookingDTO))
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const session = await requireSession(req, res)
    if (!session) return

    const { courtId, date, hour } = req.body ?? {}

    if (typeof courtId !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !Number.isInteger(hour)) {
      return res.status(400).json({ error: 'courtId, date (YYYY-MM-DD), and hour are required' })
    }

    const { rows: courtRows } = await pool.query('SELECT * FROM courts WHERE id = $1', [courtId])
    const court = courtRows[0]
    if (!court) {
      return res.status(404).json({ error: 'Court not found' })
    }
    if (hour < court.open_hour || hour >= court.close_hour) {
      return res.status(400).json({ error: 'Selected hour is outside opening hours' })
    }

    const { rows: countRows } = await pool.query(
      'SELECT COUNT(*)::int AS count FROM bookings WHERE court_id = $1 AND date = $2 AND hour = $3',
      [courtId, date, hour]
    )
    if (countRows[0].count >= court.courts_available) {
      return res.status(409).json({ error: 'No courts available for that time slot' })
    }

    const id = crypto.randomUUID()
    await pool.query(
      'INSERT INTO bookings (id, court_id, date, hour, booked_by, user_id) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, courtId, date, hour, session.user.name, session.user.id]
    )

    res.status(201).json({
      id,
      courtId,
      courtName: court.name,
      date,
      hour,
      bookedBy: session.user.name,
      userId: session.user.id,
    })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const session = await requireSession(req, res)
    if (!session) return

    const { rows } = await pool.query('SELECT user_id FROM bookings WHERE id = $1', [req.params.id])
    const booking = rows[0]
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' })
    }
    if (booking.user_id !== session.user.id) {
      return res.status(403).json({ error: "You can't cancel someone else's booking" })
    }

    await pool.query('DELETE FROM bookings WHERE id = $1', [req.params.id])
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

function toBookingDTO(row) {
  return {
    id: row.id,
    courtId: row.court_id,
    courtName: row.court_name,
    date: row.date,
    hour: row.hour,
    bookedBy: row.booked_by,
    userId: row.user_id,
  }
}

export default router
