import { Router } from 'express'
import crypto from 'node:crypto'
import { pool } from '../db.js'
import { requireAuth } from '../requireAuth.js'

const router = Router()

router.use(requireAuth)

router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT a.*, d.name AS doctor_name, d.specialty
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     WHERE a.patient_id = $1
     ORDER BY a.date, a.time`,
    [req.user.id]
  )
  res.json(rows.map(toAppointmentDto))
})

router.post('/', async (req, res, next) => {
  const { doctorId, patientName, patientPhone, date, time, reason } = req.body

  if (!doctorId || !patientName || !patientPhone || !date || !time) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  const id = crypto.randomUUID()
  try {
    const inserted = await pool.query(
      `INSERT INTO appointments (id, doctor_id, patient_id, patient_name, patient_phone, date, time, reason)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, doctorId, req.user.id, patientName.trim(), patientPhone.trim(), date, time, reason?.trim() || null]
    )
    const doctor = await pool.query('SELECT name, specialty FROM doctors WHERE id = $1', [doctorId])
    if (!doctor.rows.length) return res.status(404).json({ error: 'Doctor not found' })

    res.status(201).json(
      toAppointmentDto({ ...inserted.rows[0], doctor_name: doctor.rows[0].name, specialty: doctor.rows[0].specialty })
    )
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'That time slot was just booked. Please choose another.' })
    }
    next(err)
  }
})

router.patch('/:id/cancel', async (req, res) => {
  const { rows } = await pool.query(
    `UPDATE appointments SET status = 'cancelled' WHERE id = $1 AND patient_id = $2 RETURNING *`,
    [req.params.id, req.user.id]
  )
  if (!rows.length) return res.status(404).json({ error: 'Appointment not found' })
  res.json(toAppointmentDto(rows[0]))
})

function toAppointmentDto(row) {
  return {
    id: row.id,
    doctorId: row.doctor_id,
    doctorName: row.doctor_name,
    specialty: row.specialty,
    patientName: row.patient_name,
    patientPhone: row.patient_phone,
    date: row.date,
    time: row.time,
    reason: row.reason,
    status: row.status,
    createdAt: row.created_at,
  }
}

export default router
