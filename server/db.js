import pg from 'pg'
import { COURTS } from './seedData.js'

const { Pool } = pg

// Postgres `date` columns default to being parsed as JS Date objects, which
// can shift by a day depending on the server's local timezone. The app only
// ever deals in plain 'YYYY-MM-DD' strings, so keep dates as-is (OID 1082).
pg.types.setTypeParser(1082, (value) => value)

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required')
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS courts (
      id text PRIMARY KEY,
      name text NOT NULL,
      address text NOT NULL,
      surface text NOT NULL,
      indoor boolean NOT NULL DEFAULT false,
      price_per_hour integer NOT NULL,
      open_hour integer NOT NULL,
      close_hour integer NOT NULL,
      courts_available integer NOT NULL
    )
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id uuid PRIMARY KEY,
      court_id text NOT NULL REFERENCES courts(id),
      date date NOT NULL,
      hour integer NOT NULL,
      booked_by text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `)

  await pool.query('ALTER TABLE bookings ADD COLUMN IF NOT EXISTS user_id text')
  await pool.query('CREATE INDEX IF NOT EXISTS idx_bookings_court_date ON bookings (court_id, date)')
  await pool.query('CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id)')

  for (const court of COURTS) {
    await pool.query(
      `INSERT INTO courts (id, name, address, surface, indoor, price_per_hour, open_hour, close_hour, courts_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
      [
        court.id,
        court.name,
        court.address,
        court.surface,
        court.indoor,
        court.pricePerHour,
        court.openHour,
        court.closeHour,
        court.courtsAvailable,
      ]
    )
  }
}
