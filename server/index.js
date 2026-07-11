import express from 'express'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './auth.js'
import doctorsRouter from './routes/doctors.js'
import appointmentsRouter from './routes/appointments.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

// Better Auth parses the raw request body itself, so it must be mounted
// before express.json() to avoid the body stream being consumed twice.
app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(express.json())
app.use('/api/doctors', doctorsRouter)
app.use('/api/appointments', appointmentsRouter)

app.use((err, req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const distPath = path.join(__dirname, '..', 'dist')
if (existsSync(distPath)) {
  app.use(express.static(distPath))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

const port = process.env.PORT || 4001
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
