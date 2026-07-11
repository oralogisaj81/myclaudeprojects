import pg from 'pg'
import 'dotenv/config'

// Postgres DATE columns are parsed to JS Date at UTC midnight by default,
// which caused an off-by-one-day bug in the frontend before. Keep dates as
// plain 'YYYY-MM-DD' strings end to end instead.
pg.types.setTypeParser(1082, (val) => val)

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.')
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})
