import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './auth.js'
import { ensureSchema } from './db.js'
import courtsRouter from './routes/courts.js'
import bookingsRouter from './routes/bookings.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')

const app = express()

// Better Auth parses its own request body — it must be mounted before
// express.json(), otherwise the client hangs on "pending".
app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(express.json())

app.use('/api/courts', courtsRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

app.use(express.static(distDir))
app.use((req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

app.use((err, req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const port = process.env.PORT || 3001

ensureSchema()
  .then(() => {
    app.listen(port, () => {
      console.log(`CourtSide server listening on port ${port}`)
    })
  })
  .catch((err) => {
    console.error('Failed to initialize database schema:', err)
    process.exit(1)
  })
