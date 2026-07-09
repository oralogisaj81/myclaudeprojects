import 'dotenv/config'
import { ensureSchema, pool } from './db.js'

ensureSchema()
  .then(() => {
    console.log('Schema is up to date and courts are seeded.')
    return pool.end()
  })
  .catch((err) => {
    console.error('Migration failed:', err)
    process.exit(1)
  })
