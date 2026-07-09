import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM courts ORDER BY name')
    res.json(rows.map(toCourtDTO))
  } catch (err) {
    next(err)
  }
})

function toCourtDTO(row) {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    surface: row.surface,
    indoor: row.indoor,
    pricePerHour: row.price_per_hour,
    openHour: row.open_hour,
    closeHour: row.close_hour,
    courtsAvailable: row.courts_available,
  }
}

export default router
