import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM doctors ORDER BY name')
  res.json(rows.map(toDoctorDto))
})

router.get('/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM doctors WHERE id = $1', [req.params.id])
  if (!rows.length) return res.status(404).json({ error: 'Doctor not found' })
  res.json(toDoctorDto(rows[0]))
})

router.get('/:id/availability', async (req, res) => {
  const { date } = req.query
  if (!date) return res.status(400).json({ error: 'date query param is required' })
  const { rows } = await pool.query(
    `SELECT time FROM appointments WHERE doctor_id = $1 AND date = $2 AND status <> 'cancelled'`,
    [req.params.id, date]
  )
  res.json({ takenSlots: rows.map((r) => r.time) })
})

function toDoctorDto(row) {
  return {
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    initials: row.initials,
    color: row.color,
    rating: Number(row.rating),
    experience: row.experience,
    location: row.location,
    bio: row.bio,
    workingDays: row.working_days,
  }
}

export default router
